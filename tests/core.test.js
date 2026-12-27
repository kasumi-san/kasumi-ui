import test from 'node:test'
import assert from 'node:assert/strict'
import { h, reactive } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { validateRules, KTable, KTableColumn, KTabs, KTabPane, KOption, KSelect } from '../src/index.js'

test('表单规则支持零值、数组长度、触发时机和异步失败', async () => {
  assert.equal(await validateRules(0, { required: true, min: 0 }), '')
  assert.equal(await validateRules([1], { min: 2, message: '至少两项' }), '至少两项')
  assert.equal(await validateRules('', { required: true, trigger: 'blur' }, {}, 'change'), '')
  assert.equal(await validateRules('x', { validator: async () => { throw new Error('已存在') } }), '已存在')
})

test('声明式数据在首屏可渲染，默认标签跳过禁用项', async () => {
  const html = await renderToString(h('div', [
    h(KTable, { rows: [{ name: '霞' }] }, () => h(KTableColumn, { prop: 'name', label: '名字' })),
    h(KTabs, {}, () => [h(KTabPane, { disabled: true, name: 1 }), h(KTabPane, { name: 2 }, () => '可见内容')]),
    h(KSelect, { modelValue: 0 }, () => h(KOption, { value: 0, label: '零值' }))
  ]))
  assert.match(html, /霞/)
  assert.match(html, /可见内容/)
  assert.match(html, /value="零值"/)
})

test('表格无主键时受控选择能识别 Vue 代理行', async () => {
  const rows = [{ name: 'A' }, { name: 'B' }]
  const html = await renderToString(h(KTable, { rows, selection: reactive([rows[1]]), columns: [{ type: 'selection' }] }))
  assert.equal(html.match(/ checked/g)?.length, 1)
})
