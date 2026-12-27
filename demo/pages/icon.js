import { iconNames } from '../../src/icons.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-icon name="heart" animation="pulse" :size="26" color="var(--k-danger)" :stroke-width="2.5"/>
    <k-icon name="star" animation="spin" :duration="4500" color="var(--k-warning)"/>
    <k-icon name="rocket" animation="float" color="var(--k-primary)"/>
    ${iconNames.map(name => `<k-icon name="${name}" title="${name}"/>`).join('\n    ')}
  </k-space>`),
  variant('动效与周期', `
  <k-space vertical>
    <k-text>{{ value }} ms</k-text><k-slider v-model="value" :min="400" :max="3000" :step="100" aria-label="动画周期"/>
    <k-space><k-icon v-for="mode in ['pulse','float','spin']" :key="mode" name="star" :size="32" :animation="mode" :duration="value"/></k-space>
  </k-space>`, 1400)
]
