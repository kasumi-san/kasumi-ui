import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const filter = ref('')
    const keys = ref([2])
    const data = [
      { id: 1, label: '基础组件', children: [{ id: 2, label: '按钮' }, { id: 3, label: '标签' }] },
      { id: 4, label: '表单组件', children: [{ id: 5, label: '输入框' }, { id: 6, label: '选择器' }, { id: 7, label: '禁用项', disabled: true }] }
    ]
    return { keys, data, filter }
  }
}
