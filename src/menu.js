import { computed, h, inject, provide, ref } from 'vue'
import { Floating } from './floating.js'
import { KIcon } from './icons.js'
import { transition, useIndicator } from './motion.js'

const menuKey = Symbol('menu')
const dropdownKey = Symbol('dropdown')

export const KDropdown = {
  props: { trigger: String, placement: String, disabled: Boolean, hideOnClick: { type: Boolean, default: true } },
  emits: ['command', 'visible-change'],
  /** 将触发器和菜单放入浮层，将选中命令回传给调用者。 */
  setup(props, { slots, emit }) {
    const open = ref(false)
    /** 接收目标可见性并通知外部。 */
    function show(value) {
      open.value = value
      emit('visible-change', value)
    }
    provide(dropdownKey, command => {
      emit('command', command)
      if (props.hideOnClick) show(false)
    })
    return () => h(Floating, {
      trigger: props.trigger, placement: props.placement, disabled: props.disabled,
      modelValue: open.value, 'onUpdate:modelValue': show
    }, { reference: slots.default, default: slots.dropdown })
  }
}

export const KDropdownMenu = {
  /** 将默认插槽包装成下拉菜单并支持上下键聚焦。 */
  setup(_, { slots }) {
    return () => h('div', {
      class: 'k-dropdown-menu', role: 'menu',
      onKeydown: event => {
        if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
        event.preventDefault()
        const items = [...event.currentTarget.querySelectorAll('button:enabled')]
        const index = items.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1)
        items[(index + items.length) % items.length]?.focus()
      }
    }, slots.default?.())
  }
}

export const KDropdownItem = {
  props: { command: [String, Number, Object], disabled: Boolean, divided: Boolean, icon: String },
  /** 接收菜单项命令，点击后交给最近的下拉菜单处理。 */
  setup(props, { slots }) {
    const select = inject(dropdownKey, null)
    return () => h('button', {
      type: 'button', role: 'menuitem', disabled: props.disabled, class: { 'is-divided': props.divided },
      onClick: () => select?.(props.command)
    }, [props.icon && h(KIcon, { name: props.icon }), slots.default?.()])
  }
}

export const KMenu = {
  props: {
    modelValue: [String, Number], defaultActive: [String, Number], defaultOpeneds: Array,
    mode: String, uniqueOpened: Boolean
  },
  emits: ['update:modelValue', 'select', 'open', 'close'],
  /** 管理当前项与展开的分支，渲染横向或纵向导航。 */
  setup(props, { slots, emit }) {
    const current = ref(props.defaultActive)
    const bar = useIndicator('button[aria-current=page]')
    const active = computed(() => props.modelValue ?? current.value)
    const opened = ref(new Set(props.defaultOpeneds))
    provide(menuKey, {
      active, opened,
      /** 通过唯一索引选中菜单项。 */
      select(index) {
        current.value = index
        emit('update:modelValue', index)
        emit('select', index)
      },
      /** 切换指定分支，独占展开时保留该分支的祖先。 */
      toggle(index, parents) {
        const closing = opened.value.has(index)
        if (closing) opened.value.delete(index)
        else {
          if (props.uniqueOpened) opened.value = new Set(parents)
          opened.value.add(index)
        }
        emit(closing ? 'close' : 'open', index)
      }
    })
    return () => h('nav', { ref: bar, class: ['k-menu', { 'is-horizontal': props.mode === 'horizontal' }] }, slots.default?.())
  }
}

export const KMenuItem = {
  props: { index: { type: [String, Number], required: true }, disabled: Boolean, icon: String },
  /** 按当前激活索引与禁用状态渲染导航按钮。 */
  setup(props, { slots }) {
    const menu = inject(menuKey)
    return () => h('button', {
      type: 'button', disabled: props.disabled, 'aria-current': menu.active.value === props.index ? 'page' : undefined,
      onClick: () => menu.select(props.index)
    }, [props.icon && h(KIcon, { name: props.icon }), slots.default?.()])
  }
}

const branchKey = Symbol('menu-parents')
export const KSubMenu = {
  props: { index: [String, Number], title: String, disabled: Boolean, icon: String },
  /** 将当前路径传给子菜单，返回标题和可折叠的子节点。 */
  setup(props, { slots }) {
    const menu = inject(menuKey)
    const parents = inject(branchKey, [])
    provide(branchKey, [...parents, props.index])
    return () => {
      const open = menu.opened.value.has(props.index)
      return h('div', { class: 'k-submenu' }, [
        h('button', {
          type: 'button', disabled: props.disabled, 'aria-expanded': open, onClick: () => menu.toggle(props.index, parents)
        }, [props.icon && h(KIcon, { name: props.icon }), slots.title?.() ?? props.title, h(KIcon, { name: 'down', size: 15 })]),
        transition('k-slide', open && h('div', { class: 'k-menu-branch' }, slots.default?.()))
      ])
    }
  }
}

export const KMenuItemGroup = {
  props: { title: String },
  /** 将同一分组的标题和菜单项包装为导航分区。 */
  setup(props, { slots }) {
    return () => h('div', { class: 'k-menu-group' }, [h('small', slots.title?.() ?? props.title), slots.default?.()])
  }
}
