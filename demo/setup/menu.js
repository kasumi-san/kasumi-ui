import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const active = ref('button')
    const nested = ref('users')
    const horizontal = ref('home')
    return { active, nested, horizontal }
  }
}
