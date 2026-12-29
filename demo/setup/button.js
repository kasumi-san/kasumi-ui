import { ref } from 'vue'

export default {
  /** 初始化辅助操作配色，无入参，返回按钮选项与当前选择。 */
  setup() {
    const variants = [{ label: '鲜明', value: 'vivid' }, { label: '柔和', value: 'soft' }]
    const buttonVariant = ref('soft')
    return { variants, buttonVariant }
  }
}
