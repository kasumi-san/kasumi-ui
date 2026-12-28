import model from '../setup/switch.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space :gap="22">
    <k-switch v-model="enabled.main" active-text="已开启" inactive-text="已关闭"/>
    <k-switch v-model="enabled.night" active-icon="moon" inactive-icon="sun">夜间阅读</k-switch>
    <k-switch v-model="enabled.sync" tone="success" size="small">自动同步</k-switch>
    <k-switch v-model="enabled.push" tone="warning" size="large">通知</k-switch>
    <k-switch disabled>禁用</k-switch><k-switch :model-value="true" loading>加载中</k-switch>
  </k-space>`, model),
  variant('开关文案与联动', `
  <k-space>
    <k-switch v-model="value" tone="success" active-text="已开启" inactive-text="已关闭"/>
    <k-button :disabled="!value">发送通知</k-button>
  </k-space>`, true)
]
