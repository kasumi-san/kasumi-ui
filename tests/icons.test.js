import test from 'node:test'
import assert from 'node:assert/strict'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { KIcon, iconNames, kasumiIconNames } from '@kasumi-san/kasumi-ui/icons'
import { createIconRegistry, sakuraUrl } from '@kasumi-san/kasumi-ui'
import browser from '../demo/setup/icon.js'

/** 按传入属性和可选插件返回独立请求的图标 HTML。 */
function render(props, registry) {
  const app = createSSRApp({ render: () => h(KIcon, props) })
  if (registry) app.use(registry)
  return renderToString(app)
}

test('内置图形唯一，保留特色系列及樱花配色优先级', async () => {
  assert.equal(new Set(iconNames).size, 111)
  assert.equal(kasumiIconNames.length, 20)
  assert.ok(Object.isFrozen(iconNames) && Object.isFrozen(kasumiIconNames))
  const html = await Promise.all(iconNames.map(name => render({ name })))
  assert.equal(new Set(html).size, iconNames.length)
  assert.match(await render({ name: 'sakura', gradient: true }), /<image/)
  assert.equal((await render({ name: 'sakura', gradient: true, color: 'red' })).match(/<path/g).length, 5)
})

test('浏览器分类覆盖所有内置名称且每项都能以中文检索', () => {
  const { galleries, category, labels, query, count } = browser.setup()
  const [exclusive, common] = galleries.value
  assert.deepEqual(exclusive.names, kasumiIconNames)
  assert.deepEqual([...exclusive.names, ...common.names].sort(), [...iconNames].sort())
  const { 全部, ...categories } = common.categories
  assert.deepEqual(全部, common.names)
  assert.deepEqual(Object.values(categories).flat().sort(), [...common.names].sort())
  assert.equal(count.value, iconNames.length)
  for (const name of iconNames) {
    assert.match(labels[name], /\p{Script=Han}/u)
    query.value = labels[name]
    assert.ok(galleries.value.some(group => group.names.includes(name)))
  }
  for (const term of ['设置', 'SETTINGS', 'gear']) {
    query.value = term
    assert.deepEqual(galleries.value.map(group => group.names), [[], ['settings']])
  }
  category.value = '常用操作'
  query.value = '猫爪'
  assert.deepEqual(galleries.value.map(group => group.names), [['cat-paw'], []])
  query.value = ''
  assert.deepEqual(galleries.value[0].names, kasumiIconNames)
  assert.deepEqual(galleries.value[1].names, categories.常用操作)
})

test('外部来源支持独立请求、快照、替换、直接覆盖及透传属性', async () => {
  const name = 'team:logo-1'
  const badge = { paths: ['M1 1h2', 'M3 2v3'], viewBox: '-2 0 16 8', mode: 'fill' }
  const registry = createIconRegistry({ [name]: badge })
  const other = createIconRegistry({ [name]: { src: sakuraUrl } })
  const html = await render({ name, source: null, class: 'badge', title: '标记', animation: 'float' }, registry)
  assert.match(html, /is-float badge/)
  assert.match(html, /title="标记"/)
  assert.match(html, /viewBox="-2 0 16 8" fill="currentColor" stroke="none"/)
  assert.equal(html.match(/<path/g).length, 2)
  assert.match(await render({ name }, other), /<img src="data:image/)
  assert.equal(await render({ name }), await render({ name: 'grid' }))
  assert.equal(await render({ name: 'sakura', source: badge }), await render({ name }, registry))
  const snapshot = registry.names()
  for (const component of [() => h('svg', { id: 'brand' }), { render: () => h('svg', { id: 'brand' }) }]) {
    assert.equal(registry.register(name, { component }), registry)
    assert.match(await render({ name }, registry), /id="brand"/)
  }
  assert.equal(registry.unregister(name), true)
  assert.equal(registry.unregister(name), false)
  assert.deepEqual(snapshot, [name])
  assert.deepEqual(registry.names(), [])
  assert.ok(other.has(name) && !iconNames.includes(name))
})

test('非法输入不能覆盖原记录或绕过网格回退', async () => {
  const name = 'app:mark'
  const good = { src: '/images/logo.svg' }
  const registry = createIconRegistry({ [name]: good })
  const grid = await render({ name: 'grid' })
  for (const key of ['constructor', '__proto__', 'toString', 'App:logo', 'bad:1', 'a:b:c']) {
    assert.throws(() => registry.register(key, good), TypeError)
    assert.equal(await render({ name: key }), grid)
  }
  assert.throws(() => registry.register('home', good), TypeError)
  const line = { paths: ['M0 1L2 3'] }
  for (const source of [{}, { ...line, ...good }, { ...line, mode: 'x' }, { ...line, onload: 'x' },
    { paths: [] }, { paths: ['M1'] }, { paths: ['<svg>'] }, { component: {} }, { component: 'svg' },
    ...['0 0 0 1', '0 1 2', '1 2 Infinity 3', '1 2 3 -1'].map(viewBox => ({ ...line, viewBox })),
    ...['', ' javascript:alert(1)', 'java\tscript:x', 'data:text/html,abc'].map(src => ({ src }))]) {
    assert.throws(() => registry.register(name, source), TypeError)
    assert.equal(await render({ source, name: 'sakura' }), grid)
  }
  assert.match(await render({ name }, registry), /<img src="\/images\/logo.svg"/)
})
