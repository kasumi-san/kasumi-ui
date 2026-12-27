import test from 'node:test'
import assert from 'node:assert/strict'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import Kasumi, { KButton, KTable, KSelect, KCheckboxGroup, KTabs, KWatermark, pageRange, setTheme } from '../src/index.js'

test('水印在服务端保留插槽和零偏移，延后图片与画布处理', async () => {
  const html = await renderToString(h(KWatermark, {
    image: '/logo.svg', gap: [60, 40], offset: [0], zIndex: 0
  }, () => h('button', '预览')))
  assert.match(html, /<button>预览<\/button>/)
  assert.match(html, /--k-watermark-position:-30px 0px/)
  assert.match(html, /--k-watermark-index:0/)
})

test('独立主题容器与未知主题回退', () => {
  const root = { dataset: {} }
  for (const name of ['pink', 'orange', 'green', 'blue']) {
    assert.equal(setTheme(name, root), name)
    assert.equal(root.dataset.kTheme, name)
  }
  assert.equal(setTheme('other', root), 'blue')
})

test('长分页保留首尾、中间与边界页', () => {
  assert.deepEqual(pageRange(1, 0), [])
  assert.deepEqual(pageRange(1, 1), [1])
  assert.deepEqual(pageRange(3, 4), [1, 2, 3, 4])
  assert.deepEqual(pageRange(9, 100), [1, '…', 7, 8, 9, 10, 11, '…', 100])
  assert.deepEqual(pageRange(99, 100), [1, '…', 95, 96, 97, 98, 99, 100])
})

test('插件支持服务端渲染、加载锁定、列插槽和选中项', async () => {
  const app = createSSRApp({ render: () => h('div', [
    h(KButton, { loading: true }, () => '提交'),
    h(KSelect, { modelValue: 2, options: [{ value: 2, label: '项目' }] }),
    h(KTable, { rows: [{ id: 3 }], columns: [{ key: 'id', label: '编号' }] }, {
      id: ({ row }) => `第${row.id}项`
    })
  ]) }).use(Kasumi)
  assert.equal(app.component('KButton'), KButton)
  const html = await renderToString(app)
  assert.match(html, /button[^>]*disabled/)
  assert.match(html, /role="combobox"[^>]*value="项目"/)
  assert.match(html, /第3项/)
})

test('多选保留零值及布尔值，选项组在上限时仍能取消已选项', async () => {
  const options = [{ label: '零', value: 0 }, { label: '否', value: false }, { label: '一', value: 1 }]
  const props = { options, modelValue: [0, false] }
  const html = await renderToString(h(KSelect, { ...props, multiple: true, name: 'choice' }))
  assert.match(html, /name="choice" value="0"/)
  assert.match(html, /name="choice" value="false"/)
  assert.doesNotMatch(html, /name="choice" value="1"/)
  const group = await renderToString(h(KCheckboxGroup, { ...props, max: 2 }))
  const inputs = group.match(/<input[^>]*>/g)
  assert.equal(inputs.filter(input => input.includes('checked')).length, 2)
  assert.equal(inputs.filter(input => input.includes('disabled')).length, 1)
  assert.match(inputs[2], /disabled/)
})

test('无选中标签时，键盘入口位于第一个可用标签', async () => {
  const items = [{ label: '锁定', value: 0, disabled: true }, { label: '公开', value: 1 }]
  const html = await renderToString(h(KTabs, { items, vertical: true }))
  assert.match(html, /aria-orientation="vertical"/)
  assert.match(html, /tabindex="0">.*公开/)
  assert.equal(html.match(/tabindex="0"/g).length, 1)
})
