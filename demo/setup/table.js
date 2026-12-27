import { reactive, ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const style = reactive({ stripe: true, border: false, small: false, empty: false })
    const selected = ref([])
    const rows = [
      { name: '晴空蓝', type: '默认主题', status: '可用', tone: 'primary' },
      { name: '樱花粉', type: '可选主题', status: '可用', tone: 'success' },
      { name: '蜜柑橙', type: '可选主题', status: '可用', tone: 'success' },
      { name: '薄荷绿', type: '可选主题', status: '可用', tone: 'success' }
    ]
    return { selected, rows, style }
  }
}
