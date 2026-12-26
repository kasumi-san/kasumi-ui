import test from 'node:test'
import assert from 'node:assert/strict'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import Kasumi, { KButton, KTable, KSelect, pageRange, setTheme } from '../src/index.js'

test('独立主题容器与未知主题回退', () => {
  const root = { dataset: {} }
  setTheme('pink', root)
  assert.equal(root.dataset.kTheme, 'pink')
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
  assert.match(html, /option[^>]*selected/)
  assert.match(html, /第3项/)
})
