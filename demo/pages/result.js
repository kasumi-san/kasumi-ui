import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-row :gap="8">
    <k-col :span="12" :mobile="24"><k-result title="提交成功" description="内容已保存"/></k-col>
    <k-col :span="12" :mobile="24"><k-result title="提交失败" description="请稍后再试" icon="alert" tone="danger"/></k-col>
  </k-row>`),
  variant('带操作的结果页', `
  <k-result :title="value ? '同步完成' : '等待同步'" :description="value ? '记录已更新' : '有一条本地记录'"
    :tone="value ? 'success' : 'warning'" :icon="value ? 'check' : 'alert'">
    <template #extra><k-button @click="value = !value">{{ value ? '重置' : '立即同步' }}</k-button></template>
  </k-result>`, false)
]
