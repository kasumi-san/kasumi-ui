import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const colors = ['blue', 'pink', 'orange', 'green']
    const auto = ref(false)
    const effect = ref('slide')
    const index = ref(0)
    const interval = ref(4000)
    const durations = ref({ slide: 400, fade: 260 })
    const carousel = ref(null)
    return { colors, auto, effect, index, interval, durations, carousel }
  }
}
