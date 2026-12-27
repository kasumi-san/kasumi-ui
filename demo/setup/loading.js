import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const fullscreen = ref(false)
    const start = () => setTimeout(() => { fullscreen.value = false }, 1000)
    const busy = ref(true)
    const mode = ref('flower')
    const note = ref('海风拂过，樱花在蓝天下飘落。')
    const modes = [{ label: '圆环', value: 'spinner' }, { label: '花朵', value: 'flower' }]
    return { busy, mode, note, modes, fullscreen, start }
  }
}
