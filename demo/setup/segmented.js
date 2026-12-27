import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const value = ref('周')
    const options = ['日', '周', '月', '年'].map(item => ({ label: item, value: item, disabled: item === '年' }))
    return { value, options }
  }
}
