import { h, ref, computed } from 'vue'
import { KCheckbox } from './forms.js'
import { KIcon } from './icons.js'
import { transition } from './motion.js'

/**
 * 按叶子选中状态向上汇总，禁用分支不参与联动。
 * @param {object[]} nodes 顶层节点。
 * @param {Iterable<string|number>} checked 已选键。
 * @param {string} [key] 节点主键属性。
 * @returns {{full:Set,half:Set}} 全选与半选键集合。
 */
export function treeState(nodes, checked, key = 'id') {
  const full = new Set(checked)
  const half = new Set()
  /** 递归汇总子节点并返回当前节点是否全选。 */
  function visit(node) {
    const list = node.children?.filter(child => !child.disabled) ?? []
    const id = node[key]
    if (!list.length || node.disabled) return full.has(id)
    const count = list.map(visit).filter(Boolean).length
    if (count === list.length) full.add(id)
    else {
      full.delete(id)
      if (count || list.some(child => half.has(child[key]))) half.add(id)
    }
    return full.has(id)
  }
  nodes.forEach(visit)
  return { full, half }
}

export const KTree = {
  props: {
    data: { type: Array, required: true }, nodeKey: { type: String, default: 'id' },
    modelValue: { type: Array, default: () => [] }, showCheckbox: Boolean, checkStrictly: Boolean,
    defaultExpandAll: Boolean, expandedKeys: Array, filter: String, emptyText: { type: String, default: '暂无数据' }
  },
  emits: ['update:modelValue', 'update:expandedKeys', 'check', 'node-click'],
  /** 根据嵌套数据、选中与展开键返回带联动复选的递归树。 */
  setup(props, { emit, slots }) {
    const local = ref(new Set())
    /** 收集初始树中所有带子节点的键，无返回值。 */
    function expandAll(nodes) {
      for (const node of nodes) {
        if (!node.children?.length) continue
        local.value.add(node[props.nodeKey])
        expandAll(node.children)
      }
    }
    if (props.defaultExpandAll) expandAll(props.data)
    const opened = computed(() => props.expandedKeys ? new Set(props.expandedKeys) : local.value)
    const state = computed(() => props.checkStrictly ? { full: new Set(props.modelValue), half: new Set() }
      : treeState(props.data, props.modelValue, props.nodeKey))
    /** 将指定节点及非禁用后代切换为目标状态，回传全选及半选键。 */
    function check(node, value) {
      const keys = new Set(state.value.full)
      /** 访问本次联动范围内的单个节点，无返回值。 */
      function change(item) {
        if (item.disabled) return
        if (value) keys.add(item[props.nodeKey])
        else keys.delete(item[props.nodeKey])
        if (!props.checkStrictly) item.children?.forEach(change)
      }
      change(node)
      const result = props.checkStrictly ? { full: keys, half: [] } : treeState(props.data, keys, props.nodeKey)
      emit('update:modelValue', [...result.full])
      emit('check', [...result.full], [...result.half])
    }
    /** 根据节点和层级构造树行，过滤时保留所有命中项的祖先。 */
    function branch(node, depth = 0) {
      const id = node[props.nodeKey]
      const expanded = opened.value.has(id)
      const open = Boolean(props.filter || expanded)
      const nested = node.children?.length && open ? node.children.map(child => branch(child, depth + 1)).filter(Boolean) : []
      if (props.filter && !nested.length && !node.label.toLowerCase().includes(props.filter.toLowerCase())) return null
      return h('li', { key: id, style: { '--tree-indent': `${depth * 18}px` } }, [
        h('div', { class: 'k-tree-row' }, [
          node.children?.length ? h('button', {
            type: 'button', class: 'k-action', 'aria-expanded': open, 'aria-label': `展开或折叠 ${node.label}`,
            onClick: () => {
              const keys = new Set(opened.value)
              if (expanded) keys.delete(id)
              else keys.add(id)
              local.value = keys
              emit('update:expandedKeys', [...keys])
            }
          }, h(KIcon, { name: 'down' })) : h('span', { style: { width: '18px' } }),
          props.showCheckbox && h(KCheckbox, {
            modelValue: state.value.full.has(id), indeterminate: state.value.half.has(id), disabled: node.disabled,
            'aria-label': node.label, 'onUpdate:modelValue': value => check(node, value)
          }),
          h('button', { type: 'button', class: 'k-tree-label', disabled: node.disabled, onClick: () => emit('node-click', node) },
            slots.default?.({ node }) ?? node.label)
        ]), node.children?.length ? transition('k-slide', nested.length > 0 && h('ul', nested)) : null
      ])
    }
    return () => {
      const list = props.data.map(node => branch(node)).filter(Boolean)
      return h('ul', { class: 'k-tree' }, list.length ? list : h('li', props.emptyText))
    }
  }
}
