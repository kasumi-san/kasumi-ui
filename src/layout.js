import { h } from 'vue'
export { KScrollbar } from './scrollbar.js'

/** 根据语义标签与类名返回布局组件定义。 */
function region(tag, name) {
  return {
    props: { vertical: Boolean, gap: Number, align: String, justify: String, width: String, height: String },
    /** 读取方向和内容插槽，返回布局节点。 */
    setup(props, { slots }) {
      return () => h(tag, {
        class: [name, { 'is-vertical': props.vertical }],
        style: {
          gap: props.gap != null ? `${props.gap}px` : undefined, alignItems: props.align,
          justifyContent: props.justify, width: props.width, height: props.height
        }
      }, slots.default?.())
    }
  }
}

export const KContainer = region('div', 'k-container')
export const KHeader = region('header', 'k-header')
export const KAside = region('aside', 'k-aside')
export const KMain = region('main', 'k-main')
export const KFooter = region('footer', 'k-footer')
export const KSpace = region('div', 'k-space')

export const KRow = {
  props: { gap: { type: Number, default: 12 }, align: String },
  /** 以像素间距与子节点返回 24 栏网格。 */
  setup(props, { slots }) {
    return () => h('div', { class: 'k-row', style: { gap: `${props.gap}px`, alignItems: props.align } }, slots.default?.())
  }
}

export const KCol = {
  props: { span: { type: Number, default: 24 }, mobile: Number },
  /** 根据常规及窄屏跨列数返回列渲染器。 */
  setup(props, { slots }) {
    return () => h('div', {
      class: 'k-col', style: { '--span': props.span, '--mobile': props.mobile ?? props.span }
    }, slots.default?.())
  }
}
