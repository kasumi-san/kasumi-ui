import test from 'node:test'
import assert from 'node:assert/strict'
import { compileScript, compileTemplate, parse } from 'vue/compiler-sfc'
import { groups, loadSections } from '../demo/catalog.js'
import { parameters } from '../demo/parameters.js'
import { createApp } from 'vue'
import Kasumi, * as api from '../src/index.js'

const pages = groups.flatMap(group => group.items)
const sections = (await Promise.all(pages.map(page => loadSections(page.id)))).flat()

test('演示目录可定位、参数完整、每个组件的模板标签均可通过插件解析', () => {
  const app = createApp({}).use(Kasumi)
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
    if (name.startsWith('K') && component.setup) assert.ok(names.has(name), name)
  }
  assert.equal(app.directive('loading'), api.vLoading)
})

test('所有可复制 Vue 示例都能作为单文件组件编译', () => {
  for (const { id, code } of sections) {
    if (id === 'color') continue // 色板输出 CSS 变量
    const filename = `${id}.vue`
    const { descriptor, errors } = parse(code, { filename })
    assert.deepEqual(errors, [], filename)
    const script = descriptor.scriptSetup && compileScript(descriptor, { id })
    const result = compileTemplate({
      id, filename, source: descriptor.template.content,
      compilerOptions: { bindingMetadata: script?.bindings }
    })
    assert.deepEqual(result.errors, [], filename)
  }
})
