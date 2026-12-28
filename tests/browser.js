import { createApp, h, nextTick, reactive, ref, render } from 'vue'
import * as K from '../src/index.js'

const host = document.querySelector('#host')
const results = document.querySelector('#results')
const passed = []

/** 断言浏览器状态，失败时通过异常报告用例名称，无返回值。 */
function check(condition, label) {
  if (!condition) throw new Error(label)
  passed.push(label)
}

/** 根据选择器返回当前测试实例的元素。 */
function find(selector) {
  return host.querySelector(selector)
}

/** 在独立 Vue 根节点执行渲染函数，返回更新完成的 Promise。 */
async function mount(view) {
  render(null, host)
  render(h({ render: view }), host)
  await nextTick()
}

/** 等待两次绘制，无参数，返回下一次布局完成的 Promise。 */
function paint() {
  return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}

/** 校验多应用图标更新和图片请求竞态，无入参，返回测试任务。 */
async function icons() {
  const name = 'app:badge'
  const registry = K.createIconRegistry()
  const nodes = [document.createElement('div'), document.createElement('div')]
  host.append(...nodes)
  const apps = [registry, K.createIconRegistry({ [name]: { paths: ['M2 2h5'] } })].map((plugin, i) => {
    const app = createApp({ render: () => [h(K.KIcon, { name }), h(K.KButton, { icon: name }), h(K.KLink, { icon: name })] }).use(plugin)
    app.mount(nodes[i])
    return app
  })
  const grid = find('path').getAttribute('d')
  for (const d of ['M1 1v2', 'M2 2v3', grid]) {
    if (d === grid) registry.unregister(name)
    else registry.register(name, { paths: [d] })
    await nextTick()
    check(nodes[0].querySelectorAll(`path[d="${d}"]`).length === 3 && nodes[1].querySelectorAll('path[d="M2 2h5"]').length === 3, '注册表隔离与按钮、链接同步更新 ' + d)
  }
  apps.forEach(app => app.unmount())
  nodes.forEach(node => node.remove())
  const src = ref('data:image/png,invalid')
  await mount(() => h(K.KIcon, { source: { src: src.value }, size: 32 }))
  const old = find('img')
  await old.decode().catch(() => {})
  await paint()
  check(find('path')?.getAttribute('d') === grid && find('svg').getBoundingClientRect().width === 32, '损坏图片稳定回退')
  src.value = K.sakuraUrl
  await nextTick()
  old.dispatchEvent(new Event('error'))
  await find('img').decode()
  check(find('img').naturalWidth === 40, '图片换址恢复且忽略旧请求失败')
}

/** 校验输入法、只读、数字、缺失选项和高亮保持，无入参，返回测试任务。 */
async function inputs() {
  let clicks = 0
  await mount(() => h(K.KLink, { href: '#disabled', disabled: true, onClick: () => clicks++ }, () => '不可用'))
  find('a').click()
  check(!clicks && !find('a').hasAttribute('href'), '禁用链接不导航也不触发点击')
  for (const Tag of [K.KInput, K.KTextarea]) {
    const values = []
    await mount(() => h(Tag, { modelValue: 'a', readonly: false, clearable: true, 'onUpdate:modelValue': v => values.push(v) }))
    const el = find('input,textarea')
    check(find('.k-remove'), `${el.tagName} readonly=false 可清空`)
    el.dispatchEvent(new CompositionEvent('compositionstart'))
    el.value = 'ni'
    el.dispatchEvent(new InputEvent('input', { isComposing: true }))
    el.value = '你'
    el.dispatchEvent(new CompositionEvent('compositionend'))
    el.dispatchEvent(new InputEvent('input'))
    check(values.join() === '你', `${el.tagName} 输入法只提交一次`)
  }
  const values = []
  await mount(() => h(K.KInputNumber, { modelValue: 5, max: 7, precision: 1, 'onUpdate:modelValue': v => values.push(v) }))
  const number = find('input')
  for (const text of ['', '-', '0', '6.21', '9']) {
    number.value = text
    number.dispatchEvent(new Event('change'))
    if (!text) check(number.value === '5', '清空恢复原值')
  }
  check(values.join() === '0,6.2,7', '合法零值、精度和上限')
  const counter = ref(0)
  await mount(() => h('form', [String(counter.value), h(K.KSelect, {
    name: 'x', multiple: true, modelValue: [0, false, 'missing']
  }, () => [0, 1, 2].map(value => h(K.KOption, { value, label: String(value) })))]))
  check(new FormData(find('form')).getAll('x').join() === '0,false,missing', '远程缺项保留提交顺序')
  find('.k-select-box').click()
  await paint()
  find('[role=option]:last-child').dispatchEvent(new MouseEvent('mousemove'))
  counter.value++
  await nextTick()
  check(find('.is-active')?.textContent === '2', '无关更新保留高亮')
}

/** 用可控异步规则验证两种提交竞态及重置，无入参，返回测试任务。 */
async function forms() {
  const sample = reactive({ text: '' })
  const calls = []
  const instance = ref(null)
  await mount(() => h(K.KForm, { ref: instance, model: sample, validateDebounce: 100 }, () =>
    h(K.KFormItem, { prop: 'text', rules: { validator: v => { calls.push(v); return true } } })))
  sample.text = 'a'
  await nextTick()
  sample.text = 'ab'
  await nextTick()
  check(!calls.length, '交互校验延迟触发')
  await instance.value.validate()
  instance.value.resetFields()
  await new Promise(resolve => setTimeout(resolve, 120))
  check(calls.join() === 'ab' && sample.text === '', '手动校验立即执行，重置取消延迟调用')
  for (const action of ['合法修改', '清空必填', '重置', '重复提交']) {
    const model = reactive({ fast: '1', slow: '2' })
    const events = []
    const form = ref(null)
    let release
    const gate = new Promise(resolve => { release = resolve })
    await mount(() => h(K.KForm, {
      model, ref: form, onSubmit: () => events.push('submit'), onInvalid: () => events.push('invalid')
    }, () => [h(K.KFormItem, { prop: 'fast', required: true }),
      h(K.KFormItem, { prop: 'slow', rules: { validator: v => v === '2' ? gate : true } })]))
    find('form').requestSubmit()
    await paint()
    if (action === '合法修改') model.slow = '3'
    if (action === '清空必填') model.fast = ''
    if (action === '重置') form.value.resetFields()
    if (action === '重复提交') find('form').requestSubmit()
    release(true)
    await paint()
    check(events.join() === (action === '重置' ? '' : action === '清空必填' ? 'invalid' : 'submit'), action)
  }
}

/** 在裁剪容器、滤镜和原生模态框内验证定位、点击和键盘关闭，返回测试任务。 */
async function layers() {
  const items = Array.from({ length: 12 }, (_, value) => ({ label: `选项${value}`, value }))
  const value = ref(null)
  await mount(() => h(K.KTable, { columns: [{ key: 'a' }], rows: [{ id: 1 }] }, {
    a: () => h(K.KSelect, { options: items, 'onUpdate:modelValue': v => { value.value = v } })
  }))
  find('.k-select-box').click()
  await paint()
  const option = find('[role=option]:nth-child(3)')
  const rect = option.getBoundingClientRect()
  const hit = document.elementFromPoint(rect.left + 12, rect.top + 12)
  check(option.contains(hit), '表格外部选项命中')
  hit.click()
  check(value.value === 2, '表格内下拉可选')
  const open = ref(true)
  const events = []
  await mount(() => h(K.KDialog, {
    modelValue: open.value, 'onUpdate:modelValue': v => { open.value = v }, onClose: action => events.push(action)
  }, () => [h(K.KNovelDialog, { waitForChoice: true }, () => h(K.KPopover, {}, {
    reference: () => h('button', '浮层'), default: () => h('button', '内部按钮')
  })), h('form', { method: 'dialog' }, [h('button', '提交')])]))
  await paint()
  find('.k-trigger button').click()
  await paint()
  const anchor = find('.k-float').getBoundingClientRect()
  const popup = find('.k-floating')
  const box = popup.getBoundingClientRect()
  check(Math.abs(box.left - anchor.left) < 4 && popup.contains(document.elementFromPoint(box.left + 5, box.top + 5)), '模态滤镜内浮层定位与命中')
  popup.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  await nextTick()
  check(find('dialog').open && find('.k-trigger').getAttribute('aria-expanded') === 'false', 'Esc 只关内层')
  find('form button').click()
  await paint()
  check(!open.value && events.join() === 'confirm', '原生 dialog 表单同步且不重复关闭')
  open.value = true
  await nextTick()
  find('dialog').close()
  await paint()
  check(!open.value && events.join() === 'confirm,cancel', '外部原生关闭同步')
  await mount(() => h('div', { style: 'overflow:hidden;height:32px;transform:translateX(8px)' }, [
    h(K.KTooltip, { text: '说明' }, () => h('button', '触发'))
  ]))
  find('button').dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
  await paint()
  check(find('[role=tooltip]')?.matches(':popover-open'), '键盘聚焦时提示进入顶层')
  find('button').dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
  await nextTick()
  check(!find('[role=tooltip]'), '失焦后关闭文字提示')
}

/** 验证命令式消息框的守卫和回调，无入参，返回测试任务。 */
async function boxes() {
  let allowed = false
  const events = []
  const result = K.KMessageBox.alert('测试', { beforeClose: () => allowed, onClose: v => events.push(v) })
  const ok = document.querySelector('dialog:modal footer button')
  ok.click()
  await paint()
  check(!events.length && ok.closest('dialog').open, '消息框确认尊重关闭守卫')
  allowed = true
  ok.click()
  check(await result === 'confirm' && events.join() === 'confirm', '消息框回调只触发一次')
}

/** 验证保留面板、单项折叠、预览首次挂载和上传批处理，返回测试任务。 */
async function states() {
  const tab = ref('a')
  const items = ref([{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }])
  await mount(() => h(K.KTabs, { keepAlive: true, modelValue: tab.value, items: items.value },
    ({ value }) => h('input', { name: value })))
  check(host.querySelectorAll('input').length === 1, '未访问标签懒挂载')
  find('input').value = '草稿'
  tab.value = 'b'
  await nextTick()
  check(find('[name=a]').parentElement.hidden && !find('[name=b]').value, '隐藏面板状态隔离')
  tab.value = 'a'
  items.value.pop()
  await nextTick()
  check(find('input').value === '草稿' && !find('[name=b]'), '标签保留草稿并释放移除项')
  const open = ref(true)
  await mount(() => h(K.KCollapse, { title: '单项', modelValue: open.value, 'onUpdate:modelValue': v => { open.value = v } }))
  check(find('details').open, '折叠项初始模型')
  find('summary').click()
  await nextTick()
  check(!open.value && !find('details').open, '折叠项回写状态')
  await mount(() => h(K.KImage, { preview: true, src: K.sakuraUrl }))
  check(!find('dialog'), '关闭预览不预建弹窗')
  find('img').click()
  await nextTick()
  check(find('dialog').open, '首次预览打开')
  const api = ref(null)
  const changes = []
  const errors = []
  await mount(() => h(K.KUpload, {
    ref: api, multiple: true, beforeUpload: () => false, httpRequest: () => errors.push('sent'),
    onChange: files => changes.push(files.length), onError: error => errors.push(error)
  }))
  const data = new DataTransfer()
  for (const name of ['a', 'b', 'c']) data.items.add(new File(['x'], name))
  find('input').files = data.files
  find('input').dispatchEvent(new Event('change'))
  await nextTick()
  changes.length = 0
  api.value.clearFiles()
  check(!errors.length && changes.join() === '0', '上传拦截不报错，清空仅通知一次')
  const sent = []
  await mount(() => h(K.KUpload, { drag: true, httpRequest: ({ file }) => sent.push(file.name) }, () => '拖拽图片到这里，或点击选择'))
  const drop = find('.k-drop')
  let selections = 0
  find('input').onclick = event => { event.preventDefault(); selections++ }
  drop.click()
  check(selections === 1 && drop.textContent === '拖拽图片到这里，或点击选择', '整区点击选取文件且只有插槽提示')
  const transfer = new DataTransfer()
  transfer.items.add(new File(['x'], 'a'))
  drop.dispatchEvent(new DragEvent('drop', { dataTransfer: transfer }))
  await nextTick()
  check(sent.join() === 'a', '拖放文件触发单文件自动上传')
  for (const striped of [false, true]) {
    await mount(() => h('div', { style: 'width:80px;line-height:20px;overflow-wrap:anywhere' }, [
      h(K.KProgress, { value: 64, showText: true, striped })
    ]))
    const row = find('.k-progress-text')
    check(row.offsetHeight === 20 && row.scrollWidth <= 80 && find('.k-progress').offsetWidth > 0, '窄容器保留轨道与单行百分比')
  }
  await mount(() => h(K.KSubMenu, { index: 'm', title: '分类' }, () => h(K.KMenuItem, { index: 'x' }, () => '项目')))
  check(host.textContent.includes('项目'), '孤立菜单降级为内容')
}

/** 检查逐字更新边界、内容驱动的滚动轨道及水印缓存，无入参，返回测试任务。 */
async function updates() {
  document.documentElement.dataset.kMotion = 'full'
  let finishes = 0
  let slots = 0
  const text = '🌸你好，欢迎来到车站！'
  await new Promise(resolve => {
    render(h(K.KNovelDialog, { text, interval: 8, onFinish: () => { finishes++; resolve() } },
      () => { slots++; return '附加内容' }), host)
  })
  await paint()
  check(finishes === 1 && find('.k-novel-text').textContent === text && slots < 5, '逐字完成且不逐字刷新插槽')
  document.documentElement.dataset.kMotion = 'reduce'
  const width = ref('800px')
  await mount(() => h(K.KScrollbar, { height: 120, always: true }, () => h('div', { style: { width: width.value, height: '300px' } })))
  await paint()
  check(find('.k-scrollbar[data-x][data-y]'), '双向内容同时溢出')
  const viewport = find('.k-scroll-viewport')
  viewport.scrollTop = 90
  await paint()
  check(!find('.k-track-y .k-thumb').style.transform.includes('(0px)'), '滚动滑块跟随')
  width.value = '30px'
  await nextTick()
  await paint()
  check(!find('.k-scrollbar[data-x]'), '内容收窄后移除横轴')
  const offset = ref(0)
  await mount(() => h(K.KWatermark, { content: '示例', offset: [offset.value, 0] }))
  await paint()
  const style = find('.k-watermark').style
  const tile = style.getPropertyValue('--k-watermark-tile')
  offset.value = 32
  await paint()
  check(tile && style.getPropertyValue('--k-watermark-tile') === tile && style.getPropertyValue('--k-watermark-position') === '-18px -50px', '水印偏移与纹理独立更新')
}

document.documentElement.dataset.kMotion = 'reduce'
try {
  await icons()
  await inputs()
  await forms()
  await layers()
  await boxes()
  await states()
  await updates()
  results.textContent = `通过 ${passed.length} 项\n${passed.join('\n')}`
} catch (error) {
  results.textContent = `失败：${error.stack}`
  throw error
} finally {
  render(null, host)
}
