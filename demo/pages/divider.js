import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-divider>居中标题</k-divider>
  <k-divider dashed position="left" tone="primary">左侧虚线</k-divider>
  <k-space>资料<k-divider vertical/>偏好<k-divider vertical/>安全</k-space>`),
  variant('标题位置与颜色', `
  <k-segmented v-model="value" :options="['left','center','right']"/>
  <k-divider dashed tone="success" :position="value">章节结束</k-divider>`, 'left')
]
