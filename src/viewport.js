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
  const observer = new ResizeObserver(position)
  for (const el of elements) observer.observe(el)
  const targets = [window, window.visualViewport].filter(Boolean)
  for (const target of targets) {
    target.addEventListener('resize', position)
    target.addEventListener('scroll', position, true)
  }
  position()
  return () => {
    observer.disconnect()
    for (const target of targets) {
      target.removeEventListener('resize', position)
      target.removeEventListener('scroll', position, true)
    }
  }
}
