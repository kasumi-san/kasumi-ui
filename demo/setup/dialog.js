import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const open = ref(false)
    const custom = ref(false)
    const saved = ref(false)
    return { open, custom, saved }
  }
}
