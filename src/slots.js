import { Fragment } from 'vue'

/** 展开插槽中的 v-for 片段，返回指定声明式子组件列表。 */
export function children(nodes, component) {
  return (nodes ?? []).flatMap(node => {
    if (node.type === Fragment) return children(node.children, component)
    if (Array.isArray(component) ? !component.includes(node.type) : node.type !== component) return []
    const props = { ...node.props }
    for (const key of ['disabled', 'closable', 'sortable', 'lazy']) {
      if (props[key] === '') props[key] = true
    }
    return [{ ...props, component: node.type, slots: node.children ?? {} }]
  })
}

/** 创建仅供父组件解析的声明节点，传入名称并返回组件定义。 */
export function declaration(name) {
  return { name, render: () => null }
}
