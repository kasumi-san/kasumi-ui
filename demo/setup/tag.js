import { ref } from 'vue'
import { toneNames } from '@kasumi-san/kasumi-ui'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const tones = toneNames
    const tags = ref(['樱花', '晴空', '星辰'])
    return { tones, tags }
  }
}
