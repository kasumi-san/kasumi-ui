import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical class="columns">
    <k-row :gap="8"><k-col :span="8">8</k-col><k-col :span="16">16</k-col></k-row>
    <k-row :gap="8"><k-col v-for="n in 4" :key="n" :span="6" :mobile="12">6</k-col></k-row>
    <k-row :gap="4" align="center"><k-col :span="4">4</k-col><k-col :span="12">12</k-col><k-col :span="8">8</k-col></k-row>
    <k-text tone="info">响应式栅格 · 调整窗口宽度查看每行列数变化</k-text>
    <k-row class="responsive-row" :gap="8">
      <k-col v-for="n in 12" :key="n" :xs="12" :sm="8" :md="6" :lg="4" :xl="3" :xxl="2">{{ n }}</k-col>
    </k-row>
  </k-space>`),
  variant('列间距', `
  <k-space vertical class="columns">
    <k-text>gap = {{ value }} px</k-text>
    <k-slider v-model="value" :max="32" aria-label="列间距"/>
    <k-row :gap="value">
      <k-col v-for="n in 3" :key="n" :span="8">8 / 24</k-col>
    </k-row>
  </k-space>`, 12),
  variant('混合分栏', `
  <k-space vertical class="columns">
    <k-text>左侧跨 {{ value }} 栏，右侧跨 {{ 24 - value }} 栏</k-text>
    <k-slider v-model="value" :min="4" :max="20" aria-label="左侧跨列数"/>
    <k-row><k-col :span="value">{{ value }}</k-col><k-col :span="24-value">{{ 24-value }}</k-col></k-row>
  </k-space>`, 8),
  variant('垂直对齐', `
  <k-space vertical class="columns">
    <k-segmented v-model="value" :options="['start','center','end']"/>
    <k-row :align="value">
      <k-col v-for="n in 3" :key="n" :span="8" :style="{height: 42 + n*22 + 'px'}">{{ n }}</k-col>
    </k-row>
  </k-space>`, 'center')
]
