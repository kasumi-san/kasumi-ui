import test from 'node:test'
import assert from 'node:assert/strict'
import { h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { KButton, KHeading, KSwitch, KUpload, setStyle, styleNames } from '../src/index.js'
import { KBarChart } from '../src/charts.js'

test('风格配置可作用于独立容器，保留配色和明暗状态', () => {
  const root = { dataset: { kTheme: 'green', kMode: 'dark' } }
  assert.deepEqual(styleNames, ['minimal','kasumi','anime'])
  for (const style of styleNames) {
    assert.equal(setStyle(style, root), style)
    assert.equal(root.dataset.kStyle, style)
  }
  assert.equal(setStyle('unknown', root), 'kasumi')
  assert.deepEqual(root.dataset, { kStyle: 'kasumi', kTheme: 'green', kMode: 'dark' })
})

test('标题保留布尔开关，图形标记和按钮星光可单独启用', async () => {
  assert.doesNotMatch(await renderToString(h(KHeading, { marker: false })), /has-marker/)
  assert.match(await renderToString(h(KHeading)), /has-marker/)
  assert.match(await renderToString(h(KHeading, { marker: 'sakura' })), /k-heading-flower/)
  assert.match(await renderToString(h(KButton, { sparkle: true })), /has-sparkle/)
  assert.doesNotMatch(await renderToString(h(KButton)), /has-sparkle/)
})

test('按钮仅接受鲜明与柔和两种配色，墨色语义仍可独立使用', async () => {
  const base = { tone: 'dark', size: 'small', round: true }
  const valid = KButton.props.variant.validator
  assert.ok(valid('vivid') && valid('soft'))
  for (const name of ['dark', 'light', 'unknown']) assert.equal(valid(name), false)
  const vivid = await renderToString(h(KButton, base))
  assert.equal(await renderToString(h(KButton, { ...base, variant: 'vivid' })), vivid)
  assert.match(vivid, /is-vivid/)
  const soft = await renderToString(h(KButton, { ...base, variant: 'soft' }))
  assert.match(soft, /k-dark k-small is-soft is-round/)
  assert.doesNotMatch(soft, / variant=/)
  for (const flag of ['plain', 'text']) {
    const props = { ...base, [flag]: true }
    const html = await renderToString(h(KButton, props))
    assert.doesNotMatch(html, /is-vivid|is-soft/)
    assert.equal(await renderToString(h(KButton, { ...props, variant: 'soft' })), html)
  }
})

test('图标开关沿用原生输入语义和可访问名称', async () => {
  const html = await renderToString(h(KSwitch, { modelValue: true, activeIcon: 'moon', 'aria-label': '夜间模式' }))
  assert.match(html, /<input[^>]+role="switch"[^>]+checked/)
  assert.match(html, /aria-label="夜间模式"/)
  assert.match(html, /k-switch-icon/)
})

test('拖拽上传默认插图为装饰，自定义提示完整替换默认内容', async () => {
  const html = await renderToString(h(KUpload, { drag: true }))
  assert.match(html, /<svg[^>]+k-upload-mark[^>]+aria-hidden="true"/)
  const custom = await renderToString(h(KUpload, { drag: true }, () => '拖入照片'))
  assert.match(custom, /拖入照片/)
  assert.doesNotMatch(custom, /k-upload-mark|点击选择/)
})

test('横向柱图渐变引用独立，支持显式关闭', async () => {
  const props = { horizontal: true, categories: ['六月'], series: [{ name: '访客', data: [23] }] }
  const html = await renderToString(h(KBarChart, props))
  const id = html.match(/<linearGradient id="([^"]+)"/)[1]
  assert.ok(html.includes(`fill="url(#${id})"`))
  assert.doesNotMatch(await renderToString(h(KBarChart, { ...props, gradient: false })), /linearGradient/)
})
