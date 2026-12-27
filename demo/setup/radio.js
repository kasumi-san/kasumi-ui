import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const options = ['简约', '精致', '复古', '禁用'].map((label, value) => ({ label, value, disabled: value === 3 }))
    const picked = ref(1)
    const framed = ref(0)
    const mode = ref(2)
    const scale = ref('default')
    return { options, picked, framed, mode, scale }
  }
}
