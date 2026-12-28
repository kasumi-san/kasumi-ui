import test from 'node:test'
import assert from 'node:assert/strict'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { KIcon, iconNames, kasumiIconNames } from '@kasumi-san/kasumi-ui/icons'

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
