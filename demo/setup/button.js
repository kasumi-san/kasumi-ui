import { ref } from 'vue'

export default {
  /** 初始化辅助操作的按钮配色，无入参，返回可切换的深浅状态。 */
  setup() {
    const buttonVariant = ref('light')
    return { buttonVariant }
  }
}
