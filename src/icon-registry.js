import { provide, shallowReactive, toRaw } from 'vue'

export const registryKey = Symbol('kasumi-icons')
const externalName = /^[a-z][a-z0-9-]*:[a-z][a-z0-9-]*$/
const number = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i
const arity = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 }

/** 检查路径命令和参数组，传入 d 字符串，返回是否合法。 */
function validPath(d) {
  if (typeof d !== 'string' || !/^\s*m/i.test(d) || /[a-z]\s*,|,\s*(?:,|[a-z]|$)/i.test(d)) return false
  const tokens = d.match(/[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[^\s,]/gi)
  for (let i = 0; i < tokens.length;) {
    const command = tokens[i++].toLowerCase()
    const count = arity[command]
    if (count === undefined) return false
    if (!count) continue
    do {
      for (let j = 0; j < count; j++) {
        const token = tokens[i]
        if (command === 'a' && (j === 3 || j === 4)) {
          if (!/^[01]/.test(token)) return false
          if (token.length > 1) {
            tokens[i] = token.slice(1)
            continue
          }
        }
        if (!number.test(token) || !Number.isFinite(Number(token))) return false
        i++
      }
    } while (i < tokens.length && number.test(tokens[i]))
  }
  return true
}

/** 检查图片地址，接受相对路径、HTTP(S)、对象 URL 和图片数据，返回布尔值。 */
function validImage(src) {
  if (typeof src !== 'string' || !src.trim() || /[\x00-\x1f<>]/.test(src)) return false
  try {
    const url = new URL(src.trim(), 'https://local.invalid/')
    return ['http:', 'https:', 'blob:'].includes(url.protocol) || /^data:image\/(svg\+xml|png|webp|gif|jpe?g|avif)(;[^,]*)?,.+/i.test(src.trim())
  } catch {
    return false
  }
}

/** 从外部定义提取白名单字段并复制路径，非法输入返回 null。 */
export function normalizeIcon(source) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) return null
  const keys = Reflect.ownKeys(source)
  if (Object.hasOwn(source, 'src')) return keys.length === 1 && validImage(source.src) ? { src: source.src } : null
  if (Object.hasOwn(source, 'component')) {
    const component = toRaw(source.component)
    const valid = typeof component === 'function' || (component && typeof component === 'object' &&
      (typeof component.setup === 'function' || typeof component.render === 'function' || typeof component.template === 'string'))
    return keys.length === 1 && valid ? { component } : null
  }
  if (!Object.hasOwn(source, 'paths') || keys.some(key => !['paths', 'viewBox', 'mode'].includes(key))) return null
  const { paths, viewBox = '0 0 24 24', mode = 'stroke' } = source
  if (!Array.isArray(paths) || !paths.length || !Array.from(paths).every(validPath)) return null
  if (typeof viewBox !== 'string' || !['stroke', 'fill'].includes(mode)) return null
  const box = viewBox.trim().split(/\s*,\s*|\s+/)
  if (box.length !== 4 || !box.every(n => number.test(n) && Number.isFinite(Number(n))) || !(box[2] > 0 && box[3] > 0)) return null
  return { paths: [...paths], viewBox: box.join(' '), mode }
}

/** 从可选的名称到来源字典创建独立的 Vue 图标注册插件。 */
export function createIconRegistry(initial = {}) {
  const entries = shallowReactive(new Map())
  const registry = {
    /** 向传入的 Vue 应用提供注册表，无返回值。 */
    install(app) { app.provide(registryKey, entries) },
    /** 在 setup 中为当前子树提供独立注册表，无入参和返回值。 */
    provide() { provide(registryKey, entries) },
    /** 新增或替换指定名称的来源，成功返回当前注册表。 */
    register(name, source) {
      if (typeof name !== 'string' || !externalName.test(name)) throw new TypeError('外部图标名应为小写命名空间:图标名，如 app:logo')
      const icon = normalizeIcon(source)
      if (!icon) throw new TypeError(`图标 ${name} 需要唯一且有效的 paths、src 或 component 来源`)
      entries.set(name, icon)
      return registry
    },
    /** 删除外部名称，返回是否删除成功。 */
    unregister(name) { return entries.delete(name) },
    /** 检查指定外部名称，返回是否已注册。 */
    has(name) { return entries.has(name) },
    /** 无入参，返回当前外部名称快照。 */
    names() { return [...entries.keys()] }
  }
  for (const [name, source] of Object.entries(initial)) registry.register(name, source)
  return registry
}
