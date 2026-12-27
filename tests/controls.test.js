import test from 'node:test'
import assert from 'node:assert/strict'
import { calendarDays, dateKey } from '../src/pickers.js'
import { treeState } from '../src/tree.js'
import { accepts } from '../src/upload.js'

test('本地日历覆盖跨年、周一起始和闰日', () => {
  const days = calendarDays(new Date(2024, 1, 29)).map(dateKey)
  assert.equal(days[0], '2024-01-29')
  assert.ok(days.includes('2024-02-29'))
  assert.equal(dateKey(calendarDays(new Date(2026, 11, 1)).at(-1)), '2027-01-10')
})

test('深层树半选向上传播，禁用项不阻止全选', () => {
  const tree = [{ id: 0, children: [{ id: 1, children: [{ id: 2 }, { id: 3 }] }, { id: 4, disabled: true }] }]
  assert.deepEqual([...treeState(tree, [2]).half], [1, 0])
  assert.deepEqual([...treeState(tree, [2, 3]).full], [2, 3, 1, 0])
})

test('文件筛选区分 MIME 通配符、扩展名与不匹配文件', () => {
  const file = { name: 'K.PNG', type: 'image/png' }
  assert.ok(accepts(file, 'image/*'))
  assert.ok(accepts(file, '.jpg, .png'))
  assert.ok(!accepts(file, 'text/plain'))
})
