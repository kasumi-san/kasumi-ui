import { h } from 'vue'
import { KIcon } from './icons.js'

/** 按操作名称、点击回调及原生属性生成关闭控件；标签页内使用 span 避免嵌套按钮。 */
export function closeControl(label, onClick, attrs = {}, inline = false) {
  const attributes = inline ? { title: label } : { type: 'button', 'aria-label': label }
  return h(inline ? 'span' : 'button', { ...attributes, ...attrs, class: 'k-remove', onClick },
    h(KIcon, { name: 'close', size: 14, strokeWidth: 2.4 }))
}
