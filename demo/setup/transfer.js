import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const selected = ref([1, 3])
    const data = ['樱花','绣球','百合','玫瑰','雏菊','风铃草','桃花'].map((label, key) => ({ label, key, disabled: key === 4 }))
    return { selected, data }
  }
}
