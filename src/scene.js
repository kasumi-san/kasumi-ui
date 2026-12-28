import { h, onMounted, onBeforeUnmount, Transition } from 'vue'
import { reducedMotion } from './motion.js'
import { KIcon } from './icons.js'

const paths = {
  sparkle: 'M12 0Q13 11 24 12Q13 13 12 24Q11 13 0 12Q11 11 12 0',
  diamond: 'M12 0 23 12 12 24 1 12ZM12 6 6 12 12 18 18 12Z',
  slash: 'M5 3H9L4 21H0ZM12 3H16L11 21H7ZM19 3H23L18 21H14Z',
  triangle: 'M2 2 23 12 2 22ZM6 8V16L15 12Z',
  cross: 'M10 0H14V10H24V14H14V24H10V14H0V10H10Z',
  petal: 'M12 23Q-2 12 7 1L12 5 17 1Q26 12 12 23'
}
export const KDecoration = {
  props: { type: String, size: { type: Number, default: 18 } },
  /** 根据图案与尺寸返回隐藏于辅助技术的矢量装饰。 */
  setup(props) {
    return () => props.type === 'sakura' ? h(KIcon, { name: 'sakura', size: props.size, 'aria-hidden': true }) :
      h('svg', { width: props.size, height: props.size, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true },
        h('path', { d: Object.hasOwn(paths, props.type) ? paths[props.type] : paths.sparkle, 'fill-rule': 'evenodd' }))
  }
}
export const KBackground = {
  props: { pattern: { type: String, default: 'campus' }, particles: String, animated: Boolean, intensity: { type: Number, default: .6 } },
  /** 基于固定序列生成可复现的背景，返回装饰层和内容插槽，避免水合偏差。 */
  setup(props, { slots }) {
    return () => {
      const intensity = Math.min(1, Math.max(0, props.intensity || 0))
      const type = props.particles || ({ sakura: 'petal', night: 'sparkle', star: 'sparkle' })[props.pattern]
      const count = type === 'none' ? 0 : Math.round(24 * intensity)
      const marks = []
      for (let i = 0; i < count; i++) {
        marks.push(h(KDecoration, { type: type || ['cross','triangle','diamond','sparkle'][i % 4], size: 8 + i * 13 % 22,
          style: { left: `${(i * 37 + 3) % 100}%`, top: `${(i * 61 + 7) % 100}%`, animationDelay: `${-i * 1.3}s`, rotate: `${i * 31}deg` } }))
      }
      return h('div', { class: 'k-background' }, [h('div', { class: ['k-scenery', { 'is-animated': props.animated, 'is-falling': ['petal','sakura'].includes(type) }],
        'data-pattern': props.pattern, 'aria-hidden': true, style: { opacity: intensity } }, marks), slots.default?.()])
    }
  }
}
export const KBackdrop = {
  props: KBackground.props,
  /** 将图案属性交给固定背景，返回不拦截交互的视口装饰层。 */
  setup(props) {
    return () => h(KBackground, { ...props, class: 'k-backdrop', 'aria-hidden': true })
  }
}

/** 根据指针事件类型创建可卸载的粒子组件，返回 Vue 组件定义。 */
function pointerEffect(eventName) {
  return {
    props: { type: String, disabled: Boolean },
    /** 读取图案属性，挂载后按需生成有限时长的粒子，返回空视图。 */
    setup(props) {
      const trail = eventName === 'pointermove'
      const active = new Set()
      let last = -Infinity
      /** 根据主指针事件播放粒子，无返回值。 */
      function burst(event) {
        if (props.disabled || !event.isPrimary || reducedMotion() || (trail ? event.timeStamp - last < 52 : event.button !== 0)) return
        last = event.timeStamp
        const host = event.target.closest?.('dialog[open]') || document.body
        const rect = host === document.body ? { left: 0, top: 0 } : host.getBoundingClientRect()
        for (let i = 0; i < (trail ? 1 : 8); i++) {
          const node = document.createElement('i')
          node.className = 'k-pointer-spark'
          node.setAttribute('aria-hidden', 'true')
          node.dataset.type = props.type || 'sparkle'
          const modal = host !== document.body
          if (modal) node.style.position = 'absolute'
          node.style.left = `${event.clientX - rect.left + (modal ? host.scrollLeft : 0)}px`
          node.style.top = `${event.clientY - rect.top + (modal ? host.scrollTop : 0)}px`
          host.append(node)
          active.add(node)
          const angle = i * Math.PI / 4
          const animation = node.animate([{ transform: 'scale(1)' }, { transform: `translate(${trail ? 0 : 40 * Math.cos(angle)}px,${trail ? 15 : 40 * Math.sin(angle)}px) rotate(100deg) scale(.15)`, opacity: 0 }], { duration: 450, easing: 'ease-out' })
          animation.onfinish = animation.oncancel = () => { node.remove(); active.delete(node) }
        }
      }
      onMounted(() => document.addEventListener(eventName, burst, true))
      onBeforeUnmount(() => {
        document.removeEventListener(eventName, burst, true)
        for (const node of active) node.remove()
        active.clear()
      })
      return () => null
    }
  }
}
export const KClickEffect = pointerEffect('pointerdown')
export const KCursorEffect = pointerEffect('pointermove')
export const KPageTransition = {
  props: { type: String },
  /** 由转场类型和带键的单子节点返回先出后进的页面过渡。 */
  setup(props, { slots }) {
    return () => h(Transition, { name: props.type === 'fade' ? 'k-fade' : 'k-diagonal', mode: 'out-in' }, slots)
  }
}
