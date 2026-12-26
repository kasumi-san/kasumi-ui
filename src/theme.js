/** 将主题名写入目标元素（默认根节点），返回实际主题名。 */
export function setTheme(name, target = document.documentElement) {
  const theme = name === 'pink' ? 'pink' : 'blue'
  target.dataset.kTheme = theme
  return theme
}
