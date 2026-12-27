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
    return () => h('div', { class: 'k-row', style: { '--k-grid-gap': `${Math.max(0, props.gap)}px`, alignItems: props.align } }, slots.default?.())
  }
}

/** 根据基础跨列数与各断点覆盖值生成独立的移动优先布局变量。 */
function columnSpans(props) {
  const style = {}
  let span = props.span
  for (const point of ['xs', 'sm', 'md', 'lg', 'xl', 'xxl']) {
    span = props[point] ?? span
    style[`--k-cols-${point}`] = span
  }
  // 576–640px 兼容区间：sm、xs 显式断点均优先于旧版 mobile。
  style['--k-cols-sm-mobile'] = props.sm ?? props.xs ?? props.mobile ?? props.span
  style['--k-cols-xs'] = props.xs ?? props.mobile ?? props.span
  return style
}

export const KCol = {
  props: {
    span: { type: Number, default: 24 }, mobile: Number,
    xs: Number, sm: Number, md: Number, lg: Number, xl: Number, xxl: Number
  },
  /** 将各屏幕宽度的跨列配置和插槽映射为网格列。 */
  setup(props, { slots }) {
    return () => h('div', {
      class: 'k-col', style: columnSpans(props)
    }, slots.default?.())
  }
}
