import { h, nextTick, reactive, ref, render } from 'vue'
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

/** 校验输入法、只读、数字、缺失选项和高亮保持，无入参，返回测试任务。 */
async function inputs() {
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

try {
  await inputs()
  await forms()
  results.textContent = `通过 ${passed.length} 项\n${passed.join('\n')}`
} catch (error) {
  results.textContent = `失败：${error.stack}`
  throw error
} finally {
  render(null, host)
}
