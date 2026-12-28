export const themeNames = Object.freeze(['blue', 'pink', 'orange', 'green'])
export const styleNames = Object.freeze(['classic', 'campus', 'sakura', 'comic', 'terminal'])
export const intensityNames = Object.freeze(['low', 'medium', 'high'])

/** 将风格名写入指定容器或根元素，返回实际风格，未知值恢复经典。 */
export function setStyle(name, target = document.documentElement) {
  return (target.dataset.kStyle = styleNames.includes(name) ? name : 'classic')
}

/** 将装饰浓度写入指定容器或根元素，返回实际档位，未知值使用中档。 */
export function setIntensity(name, target = document.documentElement) {
  return (target.dataset.kIntensity = intensityNames.includes(name) ? name : 'medium')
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
