/** 读取用户当前可见区域（包含软键盘和页面缩放影响），返回布局视口坐标。 */
export function viewportBounds() {
  const viewport = window.visualViewport
  const left = viewport?.offsetLeft ?? 0
  const top = viewport?.offsetTop ?? 0
  const width = viewport?.width ?? document.documentElement.clientWidth
  const height = viewport?.height ?? document.documentElement.clientHeight
  return { left, top, right: left + width, bottom: top + height, width, height }
}

/** 监听锚点尺寸、布局视口和可见视口变化，返回供组件卸载或收起时调用的清理函数。 */
export function observeViewport(position, ...elements) {
  let frame
  /** 合并同帧尺寸及滚动通知，无参数和返回值。 */
  function schedule() {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; position() })
  }
  const observer = new ResizeObserver(schedule)
  /** 当锚点祖先的位移过渡结束时修正位置，无返回值。 */
  function settled(event) {
    if (elements.some(el => event.target.contains?.(el))) schedule()
  }
  document.addEventListener('transitionend', settled, true)
  for (const el of elements) observer.observe(el)
  const targets = [window, window.visualViewport].filter(Boolean)
  for (const target of targets) {
    target.addEventListener('resize', schedule)
    target.addEventListener('scroll', schedule, true)
  }
  position()
  return () => {
    cancelAnimationFrame(frame)
    document.removeEventListener('transitionend', settled, true)
    observer.disconnect()
    for (const target of targets) {
      target.removeEventListener('resize', schedule)
      target.removeEventListener('scroll', schedule, true)
    }
  }
}

/** 提升面板并按锚点、方向和对齐策略定位，返回监听清理函数。 */
export function mountLayer(anchor, panel, { placement, matchWidth, center, dismiss }) {
  const dialog = anchor.closest('dialog')
  // 保留 DOM 祖先以继承局部主题、表单归属与模态焦点范围。
  if (panel.showPopover && panel.isConnected) {
    panel.popover = 'manual'
    panel.showPopover()
  }
  /** 统一读取几何尺寸并更新视口坐标，无入参和返回值。 */
  function position() {
    const box = anchor.getBoundingClientRect()
    const { left, top, right, bottom, width, height } = viewportBounds()
    const upper = box.top - top - 14
    const lower = bottom - box.bottom - 14
    const w = matchWidth ? Math.min(box.width, width - 16) : panel.offsetWidth
    const h = panel.offsetHeight
    const preferred = matchWidth ? 230 : h
    const above = placement?.() === 'top' ? upper >= preferred || upper > lower : lower < preferred && upper > lower
    const x = center ? box.left + (box.width - w) / 2 : box.left
    const available = Math.max(44, above ? upper : lower)
    const actual = matchWidth ? Math.min(h, available) : h
    const y = above ? box.top - 6 - actual : box.bottom + 6
    panel.style.setProperty('--viewport-width', `${width}px`)
    panel.style.setProperty('--viewport-height', `${height}px`)
    if (matchWidth) {
      panel.style.width = `${w}px`
      panel.style.setProperty('--available', `${available}px`)
      panel.style.transformOrigin = above ? 'bottom' : 'top'
    }
    panel.style.left = `${Math.max(left + 8, Math.min(x, right - w - 8))}px`
    panel.style.top = `${Math.max(top + 8, Math.min(y, bottom - actual - 8))}px`
  }
  const stop = observeViewport(position, panel, anchor)
  dialog?.addEventListener('close', dismiss)
  return () => {
    dialog?.removeEventListener('close', dismiss)
    stop()
  }
}
