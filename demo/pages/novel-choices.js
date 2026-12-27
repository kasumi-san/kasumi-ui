import { ref } from 'vue'
import { toneNames } from '../../src/theme.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-button tone="primary" @click="open = true">全屏体验</k-button>
    <k-button :tone="tone" plain @click="palette = true">语义色：{{ tone }}</k-button>
    <k-button tone="danger" plain @click="confirming = true">删除存档</k-button>
    <span role="status">{{ result }}</span>
  </k-space>
  <k-novel-stage v-model="open" label="选择去向">
    <k-novel-choices :options="options" :tone="tone" @select="route = $event; open = false" />
  </k-novel-stage>
  <k-novel-stage v-model="palette" label="选择选项语义色">
    <k-novel-choices :options="colors" @select="tone = $event; palette = false; route = ''" />
  </k-novel-stage>
  <k-novel-stage v-model="confirming" label="你真的要删除吗？" @open="result = ''">
    <k-novel-choices :options="actions" @select="choose" />
    <k-novel-dialog speaker="删除确认" text="你真的要删除吗？" :interval="0" wait-for-choice>
      <k-space><k-tag tone="danger">存档 01</k-tag><strong>老车站的约定</strong></k-space>
    </k-novel-dialog>
  </k-novel-stage>
  <div class="novel-scene">
    <k-novel-choices v-if="!route" :options="options" :tone="tone" @select="route = $event" />
    <k-novel-dialog v-else speaker="小霞" :text="replies[route]" @next="route = ''" />
  </div>`, function novelChoices() {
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
    return { route, options, replies, open, confirming, result, actions, choose, palette, tone, colors }
  }),
  variant('对话与选项同屏', `
  <k-space vertical :gap="20">
    <k-novel-choices :options="[{label:'保存进度',value:'已保存',tone:'success'},{label:'稍后再说',value:'已暂存',tone:'warning'}]" @select="value = $event"/>
    <k-novel-dialog speaker="存档助手" :text="value" :interval="0" wait-for-choice/>
  </k-space>`, '要保存当前进度吗？')
]
