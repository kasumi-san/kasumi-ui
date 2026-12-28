import { h, nextTick, ref, render, TransitionGroup } from 'vue'
import { KDialog, KLoading } from './feedback.js'
import { KInput } from './forms.js'
import { closeControl } from './close.js'
import { toneNames } from './theme.js'

let serial = 0
const stacks = new Map()

/** 根据消息位置创建共享容器，返回响应式队列和清理函数。 */
function stackAt(position) {
  if (stacks.has(position)) return stacks.get(position)
  const host = document.createElement('div')
  const queue = ref([])
  document.body.append(host)
  /** 队列为空且最后一条已完成离场时回收根容器。 */
  function cleanup() {
    if (!host.isConnected || queue.value.length || host.querySelector('.k-toast')) return
    render(null, host)
    host.remove()
    stacks.delete(position)
  }
  const stack = { queue, cleanup }
  stacks.set(position, stack)
  render(h({
    /** 根据响应式队列返回可关闭的通知堆栈。 */
    render() {
      return h(TransitionGroup, {
        tag: 'div', name: 'k-toast', appear: true, class: ['k-stack', `at-${position}`], onAfterLeave: cleanup
      }, () => queue.value.map(item => h('div', {
        key: item.id, role: 'status', class: ['k-toast', `k-${item.tone}`, { 'has-countdown': item.countdown && item.duration > 0 }],
        style: item.countdown && item.duration > 0 ? { '--k-countdown': `${item.duration}ms` } : undefined,
        onMouseenter: item.pause, onMouseleave: item.resume
      }, [h('div', [item.title && h('strong', item.title), item.message]),
        item.showClose !== false && closeControl('关闭', item.close)
      ])))
    }
  }), host)
  return stack
}

/** 按消息种类创建命令式入口，返回含各状态快捷方法的函数。 */
function service(notification) {
  const handles = new Set()
  /** 将字符串或选项添加到堆栈，返回关闭句柄。 */
  function show(input) {
    const options = typeof input === 'string' ? { message: input } : input
    const position = options.position || (notification ? 'top-right' : 'top')
    const { queue, cleanup } = stackAt(position)
    const id = ++serial
    const duration = options.duration ?? (notification ? 4500 : 3000)
    let timer
    /** 停止自动关闭倒计时，无参数及返回值。 */
    function pause() { clearTimeout(timer) }
    /** 重新启动倒计时，零时长时保持常驻。 */
    function resume() {
      pause()
      if (duration > 0) timer = setTimeout(close, duration)
    }
    /** 幂等移除本条消息并调用关闭回调。 */
    function close() {
      if (!handles.delete(close)) return
      pause()
      queue.value = queue.value.filter(item => item.id !== id)
      nextTick(cleanup)
      options.onClose?.()
    }
    handles.add(close)
    queue.value.push({ ...options, duration, id, tone: options.tone ?? options.type ?? 'primary', close, pause, resume })
    resume()
    return { close }
  }
  show.closeAll = () => handles.forEach(close => close())
  for (const tone of toneNames) {
    show[tone] = input => show({ ...(typeof input === 'string' ? { message: input } : input), tone })
  }
  show.error = show.danger
  return show
}

export const KMessage = service(false)
export const KNotification = service(true)

/** 根据类型、正文、标题和配置打开独立弹窗，确认时返回结果，取消时拒绝。 */
function box(type, message, title, options = {}) {
  if (typeof title === 'object') { options = title; title = options.title }
  return new Promise((resolve, reject) => {
    const host = document.createElement('div')
    const { inputValue, inputPlaceholder, footer, onClose, ...config } = options
    const value = ref(inputValue ?? '')
    const visible = ref(true)
    const dialogProps = Object.fromEntries(Object.entries(config).filter(([key]) =>
      Object.hasOwn(KDialog.props, key) || ['onConfirm', 'onError', 'class', 'style'].includes(key)))
    document.body.append(host)
    /** 结束弹窗并释放 Vue 根节点，按动作完成 Promise。 */
    async function finish(action) {
      if (!visible.value) return
      visible.value = false
      if (action === 'confirm') resolve(type === 'prompt' ? { value: value.value, action } : action)
      else reject('cancel')
      try {
        onClose?.(action)
      } finally {
        await nextTick()
        const animations = host.querySelector('dialog')?.getAnimations?.() ?? []
        await Promise.allSettled(animations.filter(a => a.transitionProperty).map(a => a.finished))
        render(null, host)
        host.remove()
      }
    }
    const slots = {
      default: () => [message, type === 'prompt' && h('form', { method: 'dialog' }, h(KInput, {
        autofocus: true, modelValue: value.value, placeholder: inputPlaceholder,
        'aria-label': message, 'onUpdate:modelValue': next => { value.value = next }
      }))]
    }
    if (typeof footer === 'function') slots.footer = footer
    else if (type === 'alert') slots.footer = ({ confirm, pending }) => h('button', {
      class: 'k-button k-primary', type: 'button', disabled: pending, onClick: confirm
    }, options.confirmText ?? '确定')
    render(h({
      /** 通过受控状态驱动提示框及其离场，无入参，返回弹窗节点。 */
      render() {
        return h(KDialog, { ...dialogProps, modelValue: visible.value, title: title || '提示', onClose: finish }, slots)
      }
    }), host)
  })
}

export const KMessageBox = {
  alert: (...args) => box('alert', ...args),
  confirm: (...args) => box('confirm', ...args),
  prompt: (...args) => box('prompt', ...args)
}

const masks = new WeakMap()

/** 将指令布尔值或选项同步到独立加载节点，不替换原子元素。 */
function updateLoading(el, binding) {
  const options = typeof binding.value === 'object' && binding.value ? binding.value : { loading: Boolean(binding.value) }
  let mask = masks.get(el)
  if (!mask) {
    mask = { host: document.createElement('div') }
    mask.host.className = 'k-directive-mask'
    masks.set(el, mask)
    if (getComputedStyle(el).position === 'static') el.classList.add('k-loading-target')
  }
  const { host, previous } = mask
  if (host.parentElement !== el) el.append(host)
  const { loading, mode, size, text } = options
  const props = { loading, mode, size, text, fullscreen: binding.modifiers.fullscreen || options.fullscreen }
  if (previous && Object.keys(props).every(key => previous[key] === props[key])) return
  mask.previous = props
  host.hidden = loading === false
  render(h(KLoading, props), host)
}

export const vLoading = {
  mounted: updateLoading, updated: updateLoading,
  /** 按宿主元素移除指令创建的节点与定位类。 */
  beforeUnmount(el) {
    const host = masks.get(el)?.host
    if (!host) return
    render(null, host)
    host.remove()
    masks.delete(el)
    el.classList.remove('k-loading-target')
  }
}
