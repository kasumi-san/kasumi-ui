import { ref } from 'vue'
import { sakuraUrl } from '@kasumi-san/kasumi-ui'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const modes = ['单行', '多行', '图片'].map(value => ({ label: value, value }))
    const mode = ref('单行')
    const text = ref('Kasumi UI')
    const angle = ref(-22)
    const liked = ref(false)
    return { modes, mode, text, angle, liked, sakuraUrl }
  }
}
