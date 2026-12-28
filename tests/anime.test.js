import test from 'node:test'
import assert from 'node:assert/strict'
import { h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { setStyle, setIntensity, styleNames, intensityNames, KBackground, KHeading, KButton, KNovelStory, KAffinity, KRarity } from '../src/index.js'

test('风格与浓度独立设置，保留色系和明暗模式', () => {
  const target = { dataset: { kTheme: 'pink', kMode: 'dark' } }
  for (const style of styleNames) assert.equal(setStyle(style, target), style)
  for (const level of intensityNames) assert.equal(setIntensity(level, target), level)
  setStyle('unknown', target)
  setIntensity(undefined, target)
  assert.deepEqual(target.dataset, { kStyle: 'classic', kIntensity: 'medium', kTheme: 'pink', kMode: 'dark' })
})

test('背景粒子数量有上限，服务端输出可重复，零浓度保留插槽', async () => {
  const scene = h(KBackground, { animated: true, intensity: 42 }, () => '内容')
  const html = await renderToString(scene)
  assert.equal(html, await renderToString(scene))
  assert.equal(html.match(/<svg/g).length, 24)
  const empty = await renderToString(h(KBackground, { intensity: 0 }, () => '内容'))
  assert.doesNotMatch(empty, /<svg/)
  assert.match(empty, /内容/)
})

test('按钮变体、标题零编号、状态上限与空剧情安全渲染', async () => {
  assert.match(await renderToString(h(KButton, { variant: 'tech' })), /data-k-style="terminal"/)
  assert.doesNotMatch(await renderToString(h(KButton)), /data-k-style/)
  assert.match(await renderToString(h(KHeading, { index: 0, subtitle: 'START' })), />0<.*START/)
  assert.match(await renderToString(h(KAffinity, { value: 200 })), /100\/100/)
  assert.equal((await renderToString(h(KRarity, { value: 200 }))).match(/★/g).length, 6)
  assert.doesNotMatch(await renderToString(h(KNovelStory, { lines: [] })), /k-story/)
})
