import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const time = ref('09:30')
    const precise = ref('12:00:00')
    return { time, precise }
  }
}
