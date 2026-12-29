import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { componentSource } from '../demo/sections.js'
import { compileScript, compileTemplate, parse } from 'vue/compiler-sfc'
import { groups, loadSections } from '../demo/catalog.js'
import { parameters } from '../demo/parameters.js'
import Gallery from '../demo/views/gallery.js'
import { createApp, createSSRApp, getCurrentInstance, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import Kasumi, * as core from '../src/index.js'
import Charts, * as charts from '@kasumi-san/kasumi-ui/charts'
const api = { ...core, ...charts }

const pages = groups.flatMap(group => group.items)
const sections = (await Promise.all(pages.map(page => loadSections(page.id)))).flat()

test('组件联览可以脱离浏览器渲染，包含真实控件和可访问提示', async () => {
  const app = createSSRApp(Gallery).use(Kasumi)
  const warnings = []
  app.config.warnHandler = message => warnings.push(message)
  const html = await renderToString(app)
  assert.deepEqual(warnings, [])
  assert.match(html, /aria-current="step"/)
  assert.match(html, /aria-label="筛选可选"/)
  assert.match(html, /k-select-value/)
  assert.match(html, /k-statistic-suffix/)
})

test('全部示例可在无浏览器环境渲染，含父子组件与插槽绑定', async () => {
  const seen = new Set()
  // 弹出菜单默认关闭，按钮式单选在组内作为声明节点解析，额外覆盖实际渲染路径。
  const standalone = { id: 'standalone', view: {
    /** 生成首屏示例未直接渲染的子组件，无参数，返回节点列表。 */
    render() {
      return [h(api.KDropdownMenu, null, () => h(api.KDropdownItem, { command: 'edit' })), h(api.KRadioButton, { value: 0 })]
    }
  } }
  for (const { id, view } of [...sections, standalone]) {
    const app = createSSRApp(view).use(Kasumi).use(Charts)
    app.mixin({
      /** 记录实际渲染的组件类型，无参数和返回值。 */
      beforeCreate() { seen.add(getCurrentInstance().type) }
    })
    const warnings = []
    app.config.warnHandler = message => warnings.push(message)
    app.config.globalProperties.colors = []
    const html = await renderToString(app)
    assert.ok(html.length, id)
    assert.deepEqual(warnings, [], id)
  }
  for (const [name, component] of Object.entries(api)) {
    if (name.startsWith('K') && component.setup) assert.ok(seen.has(component), name)
  }
})

test('演示目录可定位、参数完整、每个组件的模板标签均可通过插件解析', () => {
  const app = createApp({}).use(Kasumi).use(Charts)
  assert.equal(new Set(pages.map(item => item.id)).size, pages.length)
  const names = new Set()
  for (const { id } of pages) {
    assert.ok(parameters[id]?.length, id)
    assert.ok(sections.some(section => section.id === `${id}-demo-1`), id)
  }
  assert.equal(new Set(sections.map(item => item.id)).size, sections.length)
  for (const { code } of sections) {
    for (const [, tag] of code.matchAll(/<k-([a-z-]+)/g)) {
      const name = `K${tag.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('')}`
      assert.ok(app.component(name), name)
      names.add(name)
    }
  }
  for (const [name, component] of Object.entries(api)) {
    if (name.startsWith('K') && (component.setup || component.render)) assert.ok(names.has(name), name)
  }
  assert.equal(app.directive('loading'), api.vLoading)
})

test('所有可复制 Vue 示例都能作为单文件组件编译', async () => {
  for (const item of sections) {
    const { id } = item
    if (id === 'color') continue // 色板输出 CSS 变量
    const model = item.needsScript ? readFileSync(new URL(`../demo/setup/${id}.js`, import.meta.url), 'utf8') : ''
    if (item.needsScript) assert.equal(item.view.setup, (await import(`../demo/setup/${id}.js`)).default.setup)
    const code = componentSource(item, model)
    const filename = `${id}.vue`
    const { descriptor, errors } = parse(code, { filename })
    assert.deepEqual(errors, [], filename)
    const script = (descriptor.scriptSetup || descriptor.script) && compileScript(descriptor, { id })
    const result = compileTemplate({
      id, filename, source: descriptor.template.content,
      compilerOptions: { bindingMetadata: script?.bindings }
    })
    assert.deepEqual(result.errors, [], filename)
    assert.deepEqual([...result.code.matchAll(/\b_ctx\.(\w+)/g)].map(match => match[1]), [], filename)
  }
})
