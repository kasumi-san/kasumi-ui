import { reactive, ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const model = reactive({ name: '', password: '', season: null })
    const result = ref('')
    const rules = { name: { required: true, message: '请输入昵称' }, password: { required: true, min: 6, message: '请输入至少 6 位密码' } }
    return { model, result, rules }
  }
}
