import { h } from 'vue'
import { createIconRegistry, sakuraUrl } from '@kasumi-san/kasumi-ui'

/** 绘制本地双峰标记，无入参，返回 SVG 节点。 */
function Brand() {
  return h('svg', { viewBox: '0 0 24 24', fill: 'currentColor' }, [
    h('path', { d: 'M2 19 9 4l3 6-4 9ZM11 19l6-12 5 12Z' })
  ])
}

export default {
  /** 创建仅供示例子树使用的注册表，无入参，返回来源和操作绑定。 */
  setup() {
    const registry = createIconRegistry()
    registry.provide()
    const badge = { paths: ['M12 2 22 12 12 22 2 12Z', 'M8 12h8'] }
    const solid = { mode: 'fill', viewBox: '0 0 30 18', paths: ['M1 17 11 1l6 9 4-5 8 12Z'] }
    return { registry, badge, solid, sakuraUrl, Brand }
  }
}
