import model from '../setup/icon.js'
import external from '../setup/icon-demo-3.js'
import { section, variant } from '../sections.js'

export default [
  section('图标浏览器', `
  <k-space vertical :gap="16">
    <k-space>
      <k-input v-model="query" clearable placeholder="搜索名称、含义或别名" aria-label="搜索图标" style="width:220px;max-width:100%"/>
      <k-text tone="info" aria-live="polite">{{ count }} 个图标 · 点击复制用法</k-text>
    </k-space>
    <k-space class="icon-controls">
      <k-space>尺寸 {{ size }} px<k-slider v-model="size" :min="16" :max="48" aria-label="图标尺寸" style="width:104px"/></k-space>
      <k-space>线宽 {{ strokeWidth }}<k-slider v-model="strokeWidth" :min="1" :max="2.5" :step="0.1" aria-label="图标线宽" style="width:90px"/></k-space>
      <label>颜色 <input type="color" :value="color.startsWith('#') ? color : '#4477ee'" @input="color = $event.target.value"/></label>
      <k-button size="small" @click="color = 'var(--k-primary)'">主题色</k-button>
      <label>预览动效 <select v-model="animation"><option value="">无</option><option value="spin">旋转</option><option value="float">浮动</option><option value="pulse">脉冲</option></select></label>
    </k-space>
    <div v-for="variant in previews" :key="variant.label" class="icon-preview">
      <k-icon :name="selected" :size="size" v-bind="variant.props"/>
      <span>{{ variant.label }}</span>
      <code>{{ variant.code }}</code>
      <k-button size="small" icon="copy" :aria-label="'复制' + variant.label + '用法'" @click="choose(selected, variant)">复制</k-button>
    </div>
    <template v-for="group in galleries" :key="group.title">
      <section v-if="group.names.length || (group.categories && category !== '全部')" class="icon-group" :aria-label="group.title">
        <k-space :gap="8">
          <k-heading :level="3">{{ group.title }}</k-heading>
          <k-tag size="small">{{ group.names.length }}</k-tag>
        </k-space>
        <k-space v-if="group.categories" :gap="6">
          <k-button v-for="(_, key) in group.categories" :key="key" size="small" :tone="category === key ? 'primary' : undefined" :aria-pressed="category === key" @click="category = key">{{ key }}</k-button>
        </k-space>
        <div v-if="group.names.length" class="icon-gallery k-scroll-style">
          <button v-for="name in group.names" :key="name" type="button" :aria-pressed="name === selected" @click="choose(name)">
            <k-icon :name="name" :size="size" :color="color" :stroke-width="strokeWidth"/>
            <span>{{ labels[name] }}</span><code>{{ name }}</code>
          </button>
        </div>
        <k-text v-else tone="info">当前分类无匹配图标，可切换到「全部」查看。</k-text>
      </section>
    </template>
    <k-empty v-if="!count && category === '全部'" description="未找到匹配的图标"/>
  </k-space>`, model),
  variant('基础用法', `
  <k-space>
    <k-icon name="heart" animation="pulse" :size="26" color="var(--k-danger)" :stroke-width="2.5"/>
    <k-icon name="star" animation="spin" :duration="4500" color="var(--k-warning)"/>
    <k-icon name="rocket" animation="float" color="var(--k-primary)"/>
    <k-icon name="settings" :size="24"/>
  </k-space>`),
  variant('动效与周期', `
  <k-space vertical>
    <k-text>{{ value }} ms</k-text><k-slider v-model="value" :min="400" :max="3000" :step="100" aria-label="动画周期"/>
    <k-space><k-icon v-for="mode in ['pulse','float','spin']" :key="mode" name="star" :size="32" :animation="mode" :duration="value"/></k-space>
  </k-space>`, 1400),
  section('外部来源与动态注册', `
  <k-space vertical :gap="18">
    <k-space>
      <k-icon :source="badge" :size="32"/>多路径
      <k-icon :source="solid" :size="32"/>实心
      <k-icon :source="{ src: sakuraUrl }" :size="32"/>图片
      <k-icon :source="{ component: Brand }" :size="32"/>Vue 组件
    </k-space>
    <k-space>
      <k-icon name="app:badge" :size="32"/>
      <k-button icon="app:badge">品牌中心</k-button>
      <code>app:badge · {{ registry.has('app:badge') ? '已注册' : '未注册，显示网格' }}</code>
    </k-space>
    <k-space>
      <k-button tone="primary" @click="registry.register('app:badge', badge)">注册</k-button>
      <k-button @click="registry.register('app:badge', { component: Brand })">替换</k-button>
      <k-button @click="registry.unregister('app:badge')">移除</k-button>
    </k-space>
  </k-space>`, external)
]
