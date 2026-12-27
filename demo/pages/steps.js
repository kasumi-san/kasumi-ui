import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
    <k-steps :active="step" @change="step = $event">
      <k-step title="资料" description="填写信息"/><k-step title="确认" description="核对内容"/><k-step title="完成" description="提交结果"/>
    </k-steps>
    <k-space><k-button :disabled="!step" @click="step--">上一步</k-button><k-button tone="primary" @click="step = (step + 1) % 4">{{ step === 3 ? '重置' : '下一步' }}</k-button></k-space>
  </k-space>`, function stepDemo() {
    const step = ref(1)
    return { step }
  }),
  variant('纵向步骤', `
  <k-steps vertical :active="value" @change="value = $event">
    <k-step title="下单"/><k-step title="配送中"/><k-step title="已签收"/>
  </k-steps>`, 1)
]
