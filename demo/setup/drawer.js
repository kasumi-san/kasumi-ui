import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const open = ref(false)
    const direction = ref('right')
    const enabled = ref(true)
    return { open, direction, enabled }
  }
}
