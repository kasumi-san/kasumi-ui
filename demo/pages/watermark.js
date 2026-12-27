import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <div style="display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr)">
    <k-space>
      <k-segmented v-model="mode" :options="modes"/>
      <k-input v-if="mode !== '图片'" v-model="text" aria-label="水印内容" placeholder="输入水印文字" style="width: 160px"/>
      <k-text>旋转 {{ angle }}°</k-text>
      <k-slider v-model="angle" :min="-90" :max="90" aria-label="水印角度" style="width: 140px"/>
    </k-space>
    <k-watermark :content="mode === '多行' ? [text, '仅供内部预览'] : text"
      :image="mode === '图片' ? '/src/assets/flower.svg' : ''"
      :width="mode === '图片' ? 28 : undefined" :height="mode === '图片' ? 28 : undefined"
      :rotate="angle" :gap="[68, 42]" :font="{ color: 'rgba(108, 133, 172, .38)', fontWeight: 600 }">
      <k-card title="设计稿预览">
        <div style="min-height: 220px; display: grid; place-content: center; text-align: center; gap: 16px">
          <strong>Kasumi UI · 组件设计规范</strong>
          <k-button plain tone="primary" @click="liked = !liked">{{ liked ? '已收藏' : '收藏设计稿' }}</k-button>
        </div>
      </k-card>
    </k-watermark>
  </div>`, function watermarkDemo() {
    const modes = ['单行', '多行', '图片'].map(value => ({ label: value, value }))
    const mode = ref('单行')
    const text = ref('Kasumi UI')
    const angle = ref(-22)
    const liked = ref(false)
    return { modes, mode, text, angle, liked }
  }),
  variant('控制水印密度', `
  <k-slider v-model="value" :min="8" :max="120" aria-label="水印间距"/>
  <k-watermark content="Kasumi" :gap="[value,value]" :rotate="-35" style="height:180px"/>`, 40)
]
