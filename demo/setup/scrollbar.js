import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const list = ref(null)
    const always = ref(true)
    const showStar = ref(true)
    const striped = ref(false)
    const offset = ref(0)
    const rows = ref(5)
    const diary = ['初遇晴空', '月下花园', '流星来信', '海边的风', '盛夏回响', '星夜列车', '晚霞小径', '樱花物语', '云端漫步', '银河彼岸']
    return { list, always, showStar, striped, offset, rows, diary }
  }
}
