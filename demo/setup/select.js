import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const options = [
      { label: '春日樱花', value: 0, icon: 'heart' },
      { label: '盛夏晴空', value: 1, icon: 'sun' },
      { label: '秋日红叶', value: 2, icon: 'star' },
      { label: '冬日初雪', value: 3, icon: 'moon', disabled: true }
    ]
    const value = ref(1)
    const search = ref(null)
    const many = ref([0, 2])
    const small = ref(0)
    const large = ref(null)
    return { value, options, search, many, small, large }
  }
}
