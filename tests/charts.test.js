import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import Kasumi from '@kasumi-san/kasumi-ui'
import Charts, { KAreaChart, KDonutChart, KSparkline } from '@kasumi-san/kasumi-ui/charts'
import { normalize, layers, scale } from '../src/charts/model.js'
import { slices, segments, sector } from '../src/charts/geometry.js'
import { scene } from '../src/charts/scene.js'

test('图表独立安装和样式子路径', () => {
  const app = createApp({}).use(Kasumi)
  assert.equal(app.component('KAreaChart'), undefined)
  assert.equal(app.use(Charts).component('KAreaChart'), KAreaChart)
  assert.match(import.meta.resolve('@kasumi-san/kasumi-ui/styles/charts.css'), /charts.css$/)
})

test('S2-01 缺失分段与对齐，零值及原始 ID 保留', () => {
  const p = { categories: [1,2,3,4,5], series: [{ id: 0, data: [120,230,180,350,420] }, { data: [30,60,null,90,120] }, { data: [0,NaN,'',Infinity] }] }
  const { rows } = normalize('line', p)
  assert.equal(rows[0].id, 0)
  assert.deepEqual(rows[2].values, [0,null,null,null,null])
  assert.deepEqual(segments(rows[1].values), [[30,60],[90,120]])
  assert.deepEqual(segments(rows[1].values, true), [[30,60,90,120]])
  assert.equal(segments(rows[0].values).length, 1)
})

test('S2-02/03 正负端点、面积上下边界及比例尺', () => {
  const stack = layers([[10,-4],[5,-6],[-3,8]].map(values => ({ values })), true)
  const ends = stack.flat().map(p => p.end)
  assert.deepEqual(ends, [10,-4,15,-10,-3,8])
  assert.equal(stack[0][0].outer, false)
  assert.deepEqual(scale(ends, true, {}).ticks, [-10,-5,0,5,10,15])
  const upper = layers([{ values: [2,4,1] }, { values: [3,1,6] }], true)[1]
  assert.deepEqual(upper.map(p => [p.base,p.end]), [[2,5],[4,5],[1,7]])
})

test('S2-04 扇区守恒与整环', async () => {
  const rows = [50,30,20,0].map(value => ({ values: [value] }))
  assert.deepEqual(slices(rows, 100, {}).map(s => s.span), [180,108,72])
  assert.equal(sector(100,100,80,40,0,360).match(/A/g).length, 4)
  assert.match(await renderToString(h(KDonutChart, { data: [{value:0},{value:0}] })), /暂无数据/)
})

test('S2-05 各量纲归一化半径一致', () => {
  const p = { indicators: [100,50,200].map(max => ({ max })), series: [{ data: [50,25,100] }] }
  const s = scene(normalize('radar', p), p, { width: 640, height: 320, font: 12 }, [], 'r')
  for (const { x,y } of s.points) assert.ok(Math.abs(Math.hypot(x-s.cx,y-s.cy) - 74) < 1e-6)
})

test('S2-06/07 SSR 多实例隔离、恒值居中、极小值与空态', async () => {
  const area = () => h(KAreaChart, { categories: [1,2], series: [{ data: [-1e-16,2e-16] }] })
  const html = await renderToString(h('div', [area(), area(), ...[[7],[7,7,7],[null,null]].map(data => h(KSparkline, { width: 80, height: 32, data }))]))
  assert.doesNotMatch(html, /NaN|Infinity/)
  assert.match(html, /cx="40" cy="16"/)
  assert.match(html, /M4,16L40,16L76,16/)
  assert.match(html, /暂无数据/)
  assert.equal(new Set([...html.matchAll(/linearGradient id="([^"]+)"/gi)].map(m => m[1])).size, 2)
})

test('重复标识和雷达非法维度给出诊断且不篡改数据', t => {
  const warn = t.mock.method(console, 'warn', () => {})
  const data = Object.freeze([0,0,'@1',3].map(id => Object.freeze({ id, name: '同名', value: 1 })))
  const { rows } = normalize('pie', { data })
  assert.equal(new Set(rows.map(r => r.id)).size, 4)
  assert.equal(rows[0].id, 0)
  for (const indicators of [[{},{}],[{},{},{}],[{},{},{ max: 0 }]]) {
    assert.equal(normalize('radar', { indicators, series: [{ data: [1,2,null] }] }).rows.length, 0)
  }
  assert.equal(warn.mock.callCount(), 4)
})

test('S3-01 重排保留隐藏 ID，百分比按可见总数计算，颜色取原始顺序', () => {
  const data = [50,30,20,0].map((value,id) => ({ id, name: '同名', value }))
  const p = { data, palette: ['red','blue','yellow'] }
  const model = normalize('donut', p)
  const size = { width: 320, height: 320, font: 12 }
  const visible = scene(model, p, size, [0], 's')
  assert.equal(visible.total, 50)
  assert.deepEqual(visible.points.map(pt => [pt.item.percent,pt.item.color,pt.item.dataIndex]), [[60,'blue',1],[40,'yellow',2]])
  const reordered = normalize('donut', { data: [...data].reverse() })
  assert.equal(scene(reordered, p, size, [0], 's').total, 50)
  const empty = scene(model, p, size, [0,1,2,3], 's')
  assert.equal(empty.legend.length, 4)
  assert.equal(empty.empty, true)
})

test('裁剪保留原始值，格式化结果按文本处理；堆叠方向不改变数值', async () => {
  const series = [[10,-4],[5,-6],[-3,8]].map(data => ({ data }))
  const p = { categories: ['甲','乙'], series, stacked: true, min: -5, max: 10 }
  const size = { width: 320, height: 320, font: 12 }
  const model = normalize('bar', p)
  const vertical = scene(model, p, size, [], 's')
  const horizontal = scene(model, { ...p, horizontal: true }, size, [], 's')
  assert.deepEqual(vertical.points.map(pt => pt.item), horizontal.points.map(pt => pt.item))
  assert.ok(vertical.points[2].y < vertical.plot.top && horizontal.points[2].x > horizontal.plot.right)
  const html = await renderToString(h(KAreaChart, { ...p, valueFormatter: v => `<b>${v}</b>` }))
  assert.match(html, /&lt;b&gt;-6&lt;\/b&gt;/)
  assert.doesNotMatch(html, /<b>/)
})
