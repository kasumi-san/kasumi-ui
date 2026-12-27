import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <div class="tiles">
    <div style="border: 1px solid var(--k-line)">实线边框</div>
    <div style="border: 1px dashed var(--k-info)">虚线边框</div>
    <div style="border: 1px solid var(--k-primary); border-radius: var(--k-radius)">主题圆角</div>
    <div style="box-shadow: 0 4px 18px #33456b24; border-radius: 10px">卡片阴影</div>
  </div>`),
  variant('调整圆角', `
  <k-space vertical>
    <k-slider v-model="value" :max="32" aria-label="边框圆角"/>
    <div :style="{ border: '2px solid var(--k-primary)', padding: '20px', borderRadius: value + 'px' }">圆角 {{ value }} px</div>
  </k-space>`, 14)
]
