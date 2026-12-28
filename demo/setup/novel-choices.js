import { ref } from 'vue'
import { toneNames } from '@kasumi-san/kasumi-ui'

export default {
  /** 初始化当前示例，无入参，返回模板使用的状态与操作。 */
  setup() {
    const route = ref('')
    const palette = ref(false)
    const tone = ref('primary')
    const colors = toneNames.map(value => ({ label: value, value, tone: value }))
    const open = ref(false)
    const confirming = ref(false)
    const result = ref('')
    const actions = [{ label: '是', value: 'delete', tone: 'danger' }, { label: '点错了', value: 'cancel' }]
    /** 根据选项值展示模拟删除结果并退出，无返回值。 */
    function choose(value) {
      result.value = value === 'delete' ? '已触发删除事件（演示）' : '已取消，存档保留'
      confirming.value = false
    }
    const options = [
      { label: '陪小霞去老车站', value: 'station' },
      { label: '先去问问寄信的邮差', value: 'post' },
      { label: '打开储物柜（还没有钥匙）', value: 'locker', disabled: true }
    ]
    const replies = { station: '那就跑过去吧！赶在最后一班列车进站之前。', post: '好主意！这个时间，他应该还在桥边的邮筒旁。' }
    return { opacity: ref(93), route, options, replies, open, confirming, result, actions, choose, palette, tone, colors }
  }
}
