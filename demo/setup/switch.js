import { reactive } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const enabled = reactive({ main: true, sync: true, push: false })
    return { enabled }
  }
}
