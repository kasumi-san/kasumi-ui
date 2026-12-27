import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
    <k-space><k-switch v-model="auto">自动播放</k-switch><k-segmented v-model="effect" :options="['slide','fade']"/></k-space>
    <k-carousel v-model="index" :effect="effect" :autoplay="auto" height="190px">
      <k-carousel-item v-for="color in colors" :key="color">
        <img decoding="async" loading="lazy" :src="'/demo/sakura-cel-' + color + '-small.webp'" :alt="color"/>
      </k-carousel-item>
    </k-carousel>
  </k-space>`, function carouselDemo() {
    const colors = ['blue', 'pink', 'orange', 'green']
    const auto = ref(false)
    const effect = ref('slide')
    const index = ref(0)
    return { colors, auto, effect, index }
  }),
  variant('非循环切换', `
  <k-carousel v-model="value" height="140px" :loop="false" :indicators="false">
    <k-carousel-item v-for="n in 3" :key="n"><k-frame tone="primary" background="pale">第 {{ n }} 幕</k-frame></k-carousel-item>
  </k-carousel>
  <k-text>{{ value + 1 }} / 3</k-text>`, 0)
]
