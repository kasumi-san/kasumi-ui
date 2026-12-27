import test from 'node:test'
import assert from 'node:assert/strict'
import { compileScript, compileTemplate, parse } from 'vue/compiler-sfc'
import { groups } from '../demo/examples.js'

test('所有可复制 Vue 示例都能作为单文件组件编译', () => {
  for (const { id, code } of groups.flatMap(group => group.items)) {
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
