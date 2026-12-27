import { ref } from 'vue'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const options = ['星星', '云朵', '流星'].map((label, value) => ({ label, value }))
    const picked = ref([0])
    const limited = ref([1, 2])
    const styles = ref([0, 2])
    return { options, picked, limited, styles }
  }
}
