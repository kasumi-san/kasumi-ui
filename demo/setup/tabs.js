import { reactive, ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const pages = ref([1, 2])
    const active = ref(1)
    const serial = ref(2)
    const tab = reactive({ line: 0, card: 1, segment: 2, vertical: 0 })
    const items = [
      { label: '概览', value: 0, text: '欢迎使用 Kasumi UI', symbol: 'grid' },
      { label: '版本', value: 1, text: 'v1.0.0', symbol: 'tag' },
      { label: '主题', value: 2, text: '晴空蓝、樱花粉、蜜柑橙、薄荷绿', symbol: 'color' },
      { label: '禁用', value: 3, disabled: true, symbol: 'alert' }
    ]
    return { tab, items, pages, active, serial }
  }
}
