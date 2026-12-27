import { computed, h, inject, provide, ref, watch } from 'vue'
import { Floating } from './floating.js'
import { KIcon } from './icons.js'
import { reducedMotion, transition, useIndicator } from './motion.js'

const menuKey = Symbol('menu')
const dropdownKey = Symbol('dropdown')
const branchKey = Symbol('menu-parents')
const selectedItem = '.k-menu-item[aria-current=page]'
const activeTrigger = `:scope.is-horizontal > .k-submenu:has(${selectedItem}) > .k-menu-trigger`

/** 按父子顺序定位横向菜单浮层，空间不足时翻转或改为内联，无返回值。 */
function positionBranches(root) {
  const edge = document.documentElement.clientWidth - 8
  const panels = root.querySelectorAll('.k-menu-branch:not([hidden])')
  for (const panel of panels) {
    panel.style.removeProperty('left')
    panel.classList.remove('is-inline')
  }
  // 子级坐标依赖父级最终方向，按 DOM 顺序定位。
  for (const panel of panels) {
    const width = panel.offsetWidth
    if (!width) continue
    const anchor = panel.parentElement.getBoundingClientRect()
    if (panel.parentElement.parentElement === root) {
      panel.style.left = `${Math.max(8 - anchor.left, Math.min(0, edge - anchor.left - width))}px`
    } else if (anchor.right + width + 8 > edge) {
      if (anchor.left - width >= 16) panel.style.left = `${-width - 8}px`
      else panel.classList.add('is-inline')
    }
  }
}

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
    const bar = useIndicator(`${activeTrigger}, ${selectedItem}`)
    const horizontal = computed(() => props.mode === 'horizontal')
    const active = computed(() => props.modelValue ?? current.value)
    const opened = ref(new Set(props.defaultOpeneds))
    /** 仅保留给定祖先路径，通知被关闭的横向分支，无返回值。 */
    function closeExcept(path = []) {
      for (const index of [...opened.value].reverse()) {
        if (!path.includes(index) && opened.value.delete(index)) emit('close', index)
      }
    }
    /** 对外部指针或焦点事件收起浮层，无返回值。 */
    function dismiss(event) {
      if (!bar.value.contains(event.target)) closeExcept()
    }
    /** 布局变化后更新当前菜单的展开面板，无入参与返回值。 */
    function place() {
      positionBranches(bar.value)
    }
    watch([horizontal, bar, () => [...opened.value]], ([enabled, root, branches], old, cleanup) => {
      if (!enabled || !root || !branches.length) return
      let frame
      /** 合并当前菜单的尺寸更新，无入参和返回值。 */
      function schedule() {
        if (!frame) frame = requestAnimationFrame(() => { frame = 0; place() })
      }
      place()
      document.addEventListener('pointerdown', dismiss)
      document.addEventListener('focusin', dismiss)
      window.addEventListener('resize', schedule)
      cleanup(() => {
        document.removeEventListener('pointerdown', dismiss)
        document.removeEventListener('focusin', dismiss)
        cancelAnimationFrame(frame)
        window.removeEventListener('resize', schedule)
      })
    }, { flush: 'post' })
    /** 按 Escape 收起最近一层并还原焦点，接收键盘事件，无返回值。 */
    function escape(event) {
      if (event.key !== 'Escape' || !opened.value.size) return
      const trigger = event.target.closest('.k-menu-trigger[aria-expanded=true]')
        ?? event.target.closest('.k-menu-branch')?.previousElementSibling
      if (trigger) {
        trigger.click()
        trigger.focus()
      } else closeExcept()
      event.stopPropagation()
    }
    // 仅滚动菜单本身，避免外部更新 v-model 时带动整页跳转。
    watch(active, () => {
      const root = bar.value
      const item = root?.querySelector(selectedItem)
      if (!item?.offsetHeight || root.scrollHeight <= root.clientHeight || props.mode === 'horizontal') return
      const bounds = root.getBoundingClientRect()
      const { top, bottom } = item.getBoundingClientRect()
      const delta = top < bounds.top ? top - bounds.top : Math.max(0, bottom - bounds.bottom)
      if (delta) root.scrollBy({ top: delta, behavior: reducedMotion() ? 'instant' : 'smooth' })
    }, { flush: 'post' })
    provide(branchKey, [])
    provide(menuKey, {
      active, opened, horizontal,
      /** 通过唯一索引选中菜单项。 */
      select(index) {
        if (horizontal.value) {
          bar.value.querySelector(':scope > .k-submenu:focus-within > .k-menu-trigger')?.focus()
          closeExcept()
        }
        current.value = index
        emit('update:modelValue', index)
        emit('select', index)
      },
      /** 切换指定分支，独占展开时保留该分支的祖先。 */
      toggle(index, parents) {
        const closing = opened.value.has(index)
        if (horizontal.value) {
          closeExcept(parents)
          if (closing) return
        }
        if (closing) opened.value.delete(index)
        else {
          if (props.uniqueOpened) opened.value = new Set(parents)
          opened.value.add(index)
        }
        emit(closing ? 'close' : 'open', index)
      }
    })
    return () => h('nav', { ref: bar, class: ['k-menu', { 'is-horizontal': horizontal.value }],
      onKeydown: horizontal.value ? escape : undefined }, slots.default?.())
  }
}

export const KMenuItem = {
  props: {
    index: { type: [String, Number], required: true }, disabled: Boolean, icon: String,
    description: String, href: String
  },
  /** 按当前激活索引与禁用状态渲染导航按钮。 */
  setup(props, { slots }) {
    const menu = inject(menuKey, null)
    if (!menu && !props.href) return () => h('span', { class: 'k-menu-item' }, slots.default?.())
    return () => h(props.href && !props.disabled ? 'a' : 'button', {
      class: 'k-menu-item', href: props.disabled ? undefined : props.href,
      type: props.href && !props.disabled ? undefined : 'button', disabled: props.disabled,
      'aria-current': menu?.active.value === props.index ? 'page' : undefined,
      onClick: () => menu?.select(props.index)
    }, [props.icon && h(KIcon, { name: props.icon }), h('span', slots.default?.()),
      (props.description || slots.description) && h('small', slots.description?.() ?? props.description)])
  }
}

export const KSubMenu = {
  props: { index: { type: [String, Number], required: true }, title: String, disabled: Boolean, icon: String },
  /** 将当前路径传给子菜单，返回标题和可折叠的子节点。 */
  setup(props, { slots }) {
    const menu = inject(menuKey, null)
    if (!menu) return () => h('div', [slots.title?.() ?? props.title, slots.default?.()])
    const parents = inject(branchKey, [])
    provide(branchKey, [...parents, props.index])
    return () => {
      const open = menu.opened.value.has(props.index)
      return h('div', { class: 'k-submenu' }, [
        h('button', {
          class: 'k-menu-trigger', type: 'button', disabled: props.disabled, 'aria-expanded': open,
          onClick: () => menu.toggle(props.index, parents)
        }, [props.icon && h(KIcon, { name: props.icon }), h('span', slots.title?.() ?? props.title),
          h(KIcon, { class: 'k-menu-arrow', name: 'down', size: 15 })]),
        // 横向收起后仍保留当前项，供顶层指示条追踪外部 v-model 更新。
        menu.horizontal.value ? h('div', { class: 'k-menu-branch', hidden: !open }, slots.default?.())
          : transition('k-fade', open && h('div', { class: 'k-menu-branch' }, slots.default?.()))
      ])
    }
  }
}

export const KMenuItemGroup = {
  props: {
    title: String, collapsible: { type: Boolean, default: true }, defaultCollapsed: Boolean,
    collapsed: { type: Boolean, default: undefined }
  },
  emits: ['update:collapsed'],
  /** 分类独立管理折叠状态，不占用菜单索引，也不参与子菜单互斥。 */
  setup(props, { slots, emit }) {
    const local = ref(props.defaultCollapsed)
    return () => {
      const title = slots.title?.() ?? props.title
      const toggleable = props.collapsible && !!title
      const collapsed = toggleable && (props.collapsed ?? local.value)
      return h('div', { class: 'k-menu-group' }, [
        title && (toggleable ? h('button', {
          class: 'k-menu-heading', type: 'button', 'aria-expanded': !collapsed,
          onClick: () => {
            local.value = !collapsed
            emit('update:collapsed', !collapsed)
          }
        }, [title, h(KIcon, { class: 'k-menu-arrow', name: 'down', size: 15 })])
          : h('div', { class: 'k-menu-heading' }, title)),
        h('div', { class: 'k-menu-group-body', hidden: collapsed }, slots.default?.())
      ])
    }
  }
}
