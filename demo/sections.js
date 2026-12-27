import { ref } from 'vue'
import { KMessage, KMessageBox, KNotification } from '../src/services.js'
import { toneNames } from '../src/theme.js'

/** 从标题、模板和可选的 Vue 选项模块创建示例，返回视图及模板源码。 */
export function section(label, template, model = {}) {
  const source = template.trimEnd().replace(/^\n/, '')
  return { label, view: { template: source, ...model }, needsScript: !!model.setup, code: `<template>\n${source}\n</template>` }
}

/** 将基础示例与对应选项模块的完整源文合并为可复制的单文件组件。 */
export function componentSource(item, script) {
  return item.needsScript ? `<script>\n${script.trim()}\n</script>\n\n${item.code}` : item.code
}

/** 根据标题、模板和可选 JSON 初值创建独立的参数示例。 */
export function variant(label, template, initial) {
  const seed = JSON.stringify(initial)
  /** 每次挂载创建独立模型并提供模板使用的服务，无入参，返回示例绑定。 */
  function setup() {
    return { value: ref(seed === undefined ? undefined : JSON.parse(seed)), KMessage, KMessageBox, KNotification, toneNames }
  }
  const item = section(label, template)
  item.view.setup = setup
  const services = ['KMessage', 'KMessageBox', 'KNotification', 'toneNames'].filter(name => new RegExp(`\\b${name}\\b`).test(template))
  const lines = []
  if (seed !== undefined) lines.push("import { ref } from 'vue'")
  if (services.length) lines.push(`import { ${services.join(', ')} } from '@kasumi-san/kasumi-ui'`)
  if (seed !== undefined) lines.push(`const value = ref(${seed})`)
  if (lines.length) item.code = `<script setup>\n${lines.join('\n')}\n</script>\n\n${item.code}`
  return item
}
