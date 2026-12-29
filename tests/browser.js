import { createApp, h, nextTick, reactive, ref, render } from 'vue'
import * as K from '../src/index.js'
import Charts, { KDonutChart, KLineChart } from '../src/charts.js'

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

/** 验证图例、原始事件、实时更新和独立快照，无参数，返回测试任务。 */
async function charts() {
  render(null, host)
  const chart = ref(null), hidden = ref([]), clicks = [], changes = []
  const data = [50,30,20,0].map((value,id) => ({ id, name: `分类${id}`, value }))
  const app = createApp({ render: () => h(KDonutChart, { ref: chart, data, hiddenIds: hidden.value,
    'onUpdate:hiddenIds': ids => { hidden.value = ids }, onLegendChange: e => changes.push(e), onItemClick: e => clicks.push(e) }) }).use(Charts)
  app.mount(host)
  const legends = () => [...host.querySelectorAll('[data-legend]')]
  const key = (el, key) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  const click = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  const svg = find('svg')
  click(legends()[0])
  await nextTick()
  check(changes.length === 1 && hidden.value[0] === 0 && svg.textContent.includes('60%') && svg.textContent.includes('40%') && [...svg.querySelectorAll('text')].some(t => t.textContent === '50'), '图例按 ID 0 重算占比与总数')
  key(svg, 'ArrowRight')
  key(svg, 'Enter')
  await paint()
  check(clicks.length === 1 && clicks[0].dataIndex === 1 && clicks[0].percent === 60 && find('.k-chart-tip')?.matches(':popover-open'), '键盘选中保留原始下标与顶层提示')
  key(svg, 'Escape')
  await nextTick()
  check(!find('.k-chart-tip'), 'Esc 关闭图表提示')
  for (const el of legends().slice(1)) { key(el, ' '); await nextTick() }
  await nextTick()
  check(legends().length === 4 && svg.textContent.includes('恢复'), '全部隐藏后仍可恢复')
  check(await chart.value.exportSVG().then(() => false, e => e.message === 'CHART_EMPTY'), '空图拒绝导出')
  key(legends()[0], 'Enter')
  await nextTick()
  check(find('[data-hit]') && changes.length === 5, '图例键盘恢复只触发一次')
  app.unmount()

  const values = ref([0,2,3])
  const root = document.documentElement
  root.dataset.kMotion = 'full'
  await mount(() => h('div', { style: 'width:640px', 'data-k-mode': 'dark' }, [h(KLineChart, { ref: chart, width: 640, height: 320, title: '导出图表', area: true,
    duration: 3000, updateDuration: 3000, categories: ['甲','乙','丙'], series: [{ id: 0, name: '有效', data: values.value }, { id: 1, name: '隐藏', data: [2,5,8] }], hiddenIds: [1] })]))
  await paint()
  check(find('svg').getAnimations({ subtree: true }).length, '入场动效启动')
  for (const n of [7,11,18]) {
    values.value[1] = n
    await paint()
  }
  check(find('svg').getAnimations({ subtree: true }).length, '连续更新进入过渡')
  key(find('svg'), 'ArrowRight')
  await nextTick()
  const file = await chart.value.exportSVG()
  const xml = await file.text()
  const doc = new DOMParser().parseFromString(xml, 'image/svg+xml')
  check(file.type === 'image/svg+xml' && !doc.querySelector('parsererror,[data-overlay]') && !xml.includes('var(') && xml.includes('导出图表') && xml.includes('乙: 18') && doc.querySelector('linearGradient') && doc.querySelectorAll('linearGradient').length === 1, '动效中导出最终 SVG，保留渐变并排除高亮和隐藏数据')
  check(doc.documentElement.getAttribute('fill') === getComputedStyle(find('svg')).fill && doc.querySelector('stop').getAttribute('stop-color') === getComputedStyle(find('stop')).stopColor && !doc.querySelector('desc').textContent.includes('隐藏'), '离线快照固化局部深色主题，隐藏系列不进入数据摘要')
  const png = await chart.value.exportPNG({ background: '#fff' })
  const bitmap = await createImageBitmap(png)
  check(png.type === 'image/png' && bitmap.width === 1280 && bitmap.height === 640, 'PNG 解码为 1280 × 640')
  bitmap.close()
  root.dataset.kMotion = 'reduce'
  await paint()
  check(!find('svg').getAnimations({ subtree: true }).length && find('desc').textContent.includes('乙: 18'), '减少动画立即显示最后数据')
  root.dataset.kMotion = 'full'
  await mount(() => h(KLineChart, { ref: chart, categories: ['甲','乙','丙'], duration: 0, updateDuration: 0,
    series: [{ name: '第一组', data: values.value }, { name: '第二组', data: [2,null,4] }] }))
  values.value[1] = 0
  await paint()
  key(find('svg'), 'ArrowRight')
  key(find('svg'), 'ArrowRight')
  await paint()
  check(!find('svg').getAnimations({ subtree: true }).length && find('.k-chart-tip').textContent.includes('第一组：0') && find('.k-chart-tip').textContent.includes('第二组：—'), '零时长立即更新，分类提示区分真实零与缺失值')
  find('.k-chart').style.display = 'none'
  check(await chart.value.exportPNG().then(() => false, e => e.message === 'CHART_SIZE'), '隐藏容器拒绝导出')
  root.dataset.kMotion = 'reduce'
  const instance = chart.value
  render(null, host)
  check(!document.querySelector('.k-chart-tip') && await instance.exportSVG().then(() => false, e => e.message === 'CHART_UNMOUNTED'), '卸载清除提示并拒绝导出')
}

document.documentElement.dataset.kMotion = 'reduce'
/** 检查日系风格、嵌套容器、原生开关和消息进度，无入参，返回验证任务。 */
async function refined() {
  const checked = ref(false)
  await mount(() => h('section', { 'data-k-theme': 'green', 'data-k-style': 'minimal' }, [
    h(K.KButton, { tone: 'primary' }),
    h('div', { 'data-k-style': 'kasumi', 'data-k-mode': 'dark' }, [
      h(K.KButton, { tone: 'primary', sparkle: true }),
      h(K.KSwitch, { modelValue: checked.value, activeIcon: 'sun', 'onUpdate:modelValue': on => { checked.value = on } })
    ])
  ]))
  const [minimal, styled] = [...host.querySelectorAll('.k-button')].map(el => getComputedStyle(el))
  check(minimal.backgroundImage.includes('gradient') && minimal.boxShadow === 'none', '简约鲜明按钮保留渐变并去除常驻投影')
  check(styled.backgroundSize !== minimal.backgroundSize && styled.boxShadow !== 'none', '内层标准主按钮恢复完整渐变与投影')
  check(minimal.getPropertyValue('--k-primary') !== styled.getPropertyValue('--k-primary'), '深色模式独立调整主题前景')
  find('[role=switch]').click()
  await nextTick()
  check(checked.value && find('.k-switch-icon'), '滑块随勾选状态显示图标')
  const timed = K.KMessage.success({ message: '保存成功', countdown: true, duration: 9000 })
  const pinned = K.KMessage({ message: '常驻', countdown: true, duration: 0 })
  await nextTick()
  check(document.querySelectorAll('.k-toast.has-countdown').length === 1, '只有定时消息显示倒计时')
  timed.close()
  pinned.close()
}

/** 验证按钮配色共存、动态切换与页面明暗隔离，无入参，返回验证任务。 */
async function buttonVariants() {
  const variant = ref('soft')
  const mode = ref('light')
  const shared = { tone: 'success', style: { transition: 'none' } }
  await mount(() => h('section', { 'data-k-style': 'kasumi', 'data-k-mode': mode.value }, [
    h(K.KButton, { ...shared, variant: 'vivid' }),
    h(K.KButton, { ...shared, variant: variant.value }),
    h('div', { 'data-k-style': 'minimal' }, h(K.KButton, { ...shared, variant: 'soft', loading: true }))
  ]))
  const [vivid, dynamic, simple] = host.querySelectorAll('button')
  const a = getComputedStyle(vivid)
  const b = getComputedStyle(dynamic)
  check(a.fontWeight === '550' && b.fontWeight === '550', '两套按钮保留原字重')
  check(a.backgroundImage.includes('gradient') && b.backgroundImage.includes('gradient') && a.backgroundImage !== b.backgroundImage, '同一语义色的鲜明与柔和按钮使用不同渐变')
  check(simple.disabled && getComputedStyle(simple).backgroundImage === 'none', '简约柔和按钮使用纯色并保留加载锁定')
  const day = b.color
  mode.value = 'dark'
  await nextTick()
  check(b.color !== day && dynamic.classList.contains('is-soft') && vivid.classList.contains('is-vivid'), '页面明暗变化不切换按钮配色')
  dynamic.focus()
  variant.value = 'vivid'
  await nextTick()
  check(document.activeElement === dynamic && a.backgroundImage === b.backgroundImage, '动态切换为鲜明配色保留按钮焦点')
  await mount(() => K.styleNames.map(style => h('div', { 'data-k-style': style }, K.toneNames.map(tone => h(K.KButton, { tone })))))
  const buttons = [...host.querySelectorAll('button')]
  check(buttons.length === K.styleNames.length * K.toneNames.length && buttons.every(el => getComputedStyle(el).backgroundImage.includes('linear-gradient')), '三档风格下六种语义色的鲜明按钮都有渐变')
}

/** 验证暗色选中态、局部风格隔离与表格行选择，无参数，返回验证任务。 */
async function componentStyles() {
  await mount(() => h('div', { 'data-k-theme': 'orange', 'data-k-style': 'kasumi', 'data-k-mode': 'dark' }, [
    h(K.KButton, { tone: 'primary' }),
    h(K.KPagination, { pages: 3 }),
    h(K.KSteps, { active: 1, items: [{ title: '开始' }, { title: '校对' }] }),
    h(K.KTag, { effect: 'solid', tone: 'warning' }, () => '等待确认'),
    h(K.KAlert, { solid: true, tone: 'warning' }, () => '检查输入'),
    h('div', { 'data-k-style': 'minimal' }, [h(K.KTag, { tone: 'primary' }, () => '简约')]),
    h('div', { 'data-k-style': 'anime' }, [h(K.KTimeline, null, () => h(K.KTimelineItem, { timestamp: '09:00' }))])
  ]))
  const button = getComputedStyle(find('.k-button'))
  const step = getComputedStyle(find('.k-steps [aria-current] b'))
  const page = getComputedStyle(find('.k-pages [aria-current]'))
  check(button.color === step.color && button.color === page.color && step.backgroundImage === button.backgroundImage, '深色页面的当前步骤和页码使用匹配底色的文字')
  find('div').style.setProperty('--k-button-gradient', 'none')
  check(button.backgroundImage === 'none' && page.backgroundImage !== 'none', '局部按钮覆盖不改变分页选中态')
  const tag = getComputedStyle(find('.k-tag.k-warning'))
  const alert = getComputedStyle(find('.k-alert'))
  check(tag.color === alert.color && tag.backgroundImage === alert.backgroundImage && tag.backgroundImage.includes('gradient'), '标签与提示共用警告配色')
  check(getComputedStyle(find('.k-tag.k-primary')).backgroundImage === 'none' && getComputedStyle(find('.k-timeline li'), '::before').rotate === '45deg', '嵌套简约与幻想样式互不干扰')

  await mount(() => h(K.KTable, { rows: [{ id: 1 }], columns: [{ type: 'selection' }, { key: 'flag' }] }, {
    flag: () => h(K.KSwitch, { modelValue: true })
  }))
  const cell = getComputedStyle(find('tbody td'))
  check(cell.boxShadow === 'none', '业务开关不触发行选择高亮')
  find('tbody .k-table-selection input').click()
  await nextTick()
  check(cell.boxShadow.includes('inset'), '表格选择列勾选时显示行标记')
}

/** 检查选择面板定位、当前值、键盘输入与窄容器中的双栏布局，无参数，返回验证任务。 */
async function pickerStyles() {
  const model = ref('21:45:52')
  await mount(() => h(K.KTimePicker, { modelValue: model.value, seconds: true, step: 5, 'onUpdate:modelValue': value => { model.value = value } }))
  find('.k-trigger button').click()
  await paint()
  const selected = [...host.querySelectorAll('.k-time [aria-pressed=true]')]
  check(selected.map(item => item.textContent).join(':') === '21:45:52', '时间面板保留时分秒')
  check(selected.every(item => {
    const list = item.parentElement
    const top = item.offsetTop - list.scrollTop
    return top >= 0 && top + item.offsetHeight <= list.clientHeight + 1 && list.scrollWidth <= list.clientWidth
  }), '时间面板打开时各列选中项可见且不横向溢出')
  find('.k-time button').click()
  await nextTick()
  check(model.value === '21:45:52', '切换时间列暂不提交')
  find('.k-confirm-actions button').click()
  await nextTick()
  check(model.value === '00:45:52', '确认后提交时间')

  await mount(() => h(K.KDatePicker))
  find('.k-trigger button').click()
  await paint()
  check(find('.k-days [aria-current=date]')?.getAttribute('aria-pressed') === 'false', '今天与已选日期独立标记')
  await mount(() => h(K.KColorPicker, { modelValue: '#397AFA' }))
  find('.k-trigger button').click()
  await paint()
  check(find('.k-swatches [aria-pressed=true]')?.title === '#397afa', '预设颜色高亮忽略十六进制大小写')

  const width = ref('280px')
  await mount(() => h(K.KTransfer, { style: { width: width.value }, data: [{ key: 0, label: '樱花' }], filterable: true }))
  const [left, right] = host.querySelectorAll('.k-transfer-panel')
  check(right.getBoundingClientRect().top >= left.getBoundingClientRect().bottom && left.scrollWidth <= left.clientWidth, '穿梭框根据实际容器宽度上下排列')
  width.value = '550px'
  await paint()
  check(left.getBoundingClientRect().right < right.getBoundingClientRect().left, '宽度恢复时穿梭框重新并排')
}

/** 在独立视口检查后台三块区域及抽屉切换，无入参，返回验证任务。 */
async function dashboardLayout() {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;inset:0;width:1280px;height:420px;border:0;opacity:0;pointer-events:none'
  frame.src = '/demo/preview.html'
  const ready = new Promise(resolve => frame.addEventListener('load', resolve, { once: true }))
  document.body.append(frame)
  try {
    await ready
    const doc = frame.contentDocument
    for (let i = 0; i < 60 && !doc.querySelector('.desk-main'); i++) await paint()
    const rail = doc.querySelector('aside.rail')
    const header = doc.querySelector('.desk-header')
    const main = doc.querySelector('.desk-main')
    check(rail?.offsetHeight === 420 && rail.offsetTop === 0, '后台侧栏占满视口高度')
    check(header.offsetLeft === rail.offsetWidth && main.offsetLeft === header.offsetLeft && main.offsetTop === header.offsetHeight, '页头和主区域在侧栏右侧上下排列')
    main.scrollTop = 200
    check(main.scrollTop > 0 && doc.documentElement.scrollHeight === 420 && header.getBoundingClientRect().top === 0, '短视口仅主区域滚动，页头保持可见')
    doc.querySelector('.menu-toggle').click()
    await paint()
    check(doc.querySelector('.desk.is-compact'), '桌面侧栏可收起')
    frame.style.width = '375px'
    await paint()
    doc.querySelector('.menu-toggle').click()
    await paint()
    const drawer = doc.querySelector('dialog.rail[open]')
    check(drawer?.offsetHeight === 420, '手机使用全高导航抽屉')
    drawer.querySelector('[title="草稿箱"]').click()
    await paint()
    check(!drawer.open && main.scrollTop === 0 && main.querySelector('h1').textContent === '草稿箱', '选择栏目关闭抽屉并回到主区域顶部')
  } finally {
    frame.remove()
  }
}

try {
  await icons()
  await inputs()
  await forms()
  await layers()
  await boxes()
  await states()
  await updates()
  await charts()
  await refined()
  await buttonVariants()
  await componentStyles()
  await pickerStyles()
  await dashboardLayout()
  results.textContent = `通过 ${passed.length} 项\n${passed.join('\n')}`
} catch (error) {
  results.textContent = `失败：${error.stack}`
  throw error
} finally {
  render(null, host)
}
