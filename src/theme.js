export const themeNames = Object.freeze(['blue', 'pink', 'orange', 'green'])
export const styleNames = Object.freeze(['minimal', 'kasumi', 'anime'])

/** 将设计风格写入目标容器（默认根元素），返回实际风格；未知值回退到标准档。 */
export function setStyle(name, target = document.documentElement) {
  const style = styleNames.includes(name) ? name : 'kasumi'
  target.dataset.kStyle = style
  return style
}
export const toneNames = Object.freeze(['primary', 'success', 'warning', 'danger', 'info', 'dark'])

/** 将主题名写入目标元素（默认根节点），返回实际主题名。 */
export function setTheme(name, target = document.documentElement) {
  const theme = themeNames.includes(name) ? name : 'blue'
  target.dataset.kTheme = theme
  return theme
}

/** 按布尔开关设置目标元素（默认根节点）的深色模式，返回实际开关状态。 */
export function setDarkMode(enabled, target = document.documentElement) {
  target.dataset.kMode = enabled ? 'dark' : 'light'
  return Boolean(enabled)
}
