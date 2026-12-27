import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const count = ref(2)
    const price = ref(1.25)
    return { count, price }
  }
}
