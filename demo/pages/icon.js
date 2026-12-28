import { iconNames, kasumiIconNames } from '../../src/icons.js'
import model from '../setup/icon.js'
import { section, variant } from '../sections.js'

export default [
  section('Kasumi 特色图标', `
  <k-space vertical :gap="16">
    <k-space>
      <k-input v-model="query" clearable placeholder="搜索名称或中文含义" aria-label="搜索特色图标" style="width:210px"/>
      <k-slider v-model="size" :min="16" :max="48" aria-label="图标尺寸" style="width:140px"/>
      <k-text>{{ size }} px</k-text>
      <k-text tone="info">{{ icons.length }} 个图标 · 点击复制用法</k-text>
    </k-space>
    <div v-if="icons.length" class="icon-gallery">
      <button v-for="name in icons" :key="name" type="button" :aria-pressed="name === selected" @click="choose(name)">
        <k-icon :name="name" :size="size" color="var(--k-primary)"/>
        <span>{{ labels[name] }}</span><code>{{ name }}</code>
      </button>
    </div>
    <k-empty v-else description="未找到匹配的图标"/>
    <div v-for="variant in previews" :key="variant.label" class="icon-preview">
      <k-icon :name="selected" :size="size" v-bind="variant.props"/>
      <span>{{ variant.label }}</span>
      <code>{{ variant.code }}</code>
      <k-button size="small" icon="copy" :aria-label="'复制' + variant.label + '用法'" @click="choose(selected, variant)">复制</k-button>
    </div>
  </k-space>`, model),
  variant('基础用法', `
  <k-space>
    <k-icon name="heart" animation="pulse" :size="26" color="var(--k-danger)" :stroke-width="2.5"/>
    <k-icon name="star" animation="spin" :duration="4500" color="var(--k-warning)"/>
    <k-icon name="rocket" animation="float" color="var(--k-primary)"/>
    ${iconNames.filter(name => !kasumiIconNames.includes(name)).map(name => `<k-icon name="${name}" title="${name}"/>`).join('\n    ')}
  </k-space>`),
  variant('动效与周期', `
  <k-space vertical>
    <k-text>{{ value }} ms</k-text><k-slider v-model="value" :min="400" :max="3000" :step="100" aria-label="动画周期"/>
    <k-space><k-icon v-for="mode in ['pulse','float','spin']" :key="mode" name="star" :size="32" :animation="mode" :duration="value"/></k-space>
  </k-space>`, 1400)
]
