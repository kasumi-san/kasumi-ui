import model from '../setup/carousel.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
    <k-space>
      <k-switch v-model="auto">自动播放</k-switch>
      <k-segmented v-model="effect" :options="['slide','fade']" aria-label="切换效果"/>
      <k-button tone="primary" @click="carousel.next()">预览下一张</k-button>
    </k-space>
    <k-space :gap="24">
      <k-space :gap="8">自动播放间隔（ms）
        <k-input-number v-model="interval" :min="500" :step="500" :precision="0" aria-label="自动播放间隔（ms）"/>
      </k-space>
      <k-space :gap="8">切换动画时长（ms）
        <k-input-number v-model="durations[effect]" :min="0" :step="50" :precision="0" aria-label="切换动画时长（ms）"/>
      </k-space>
    </k-space>
    <k-text v-if="auto && durations[effect] >= interval" tone="warning">动画时长不小于播放间隔，下一次切换可能打断动画。</k-text>
    <k-carousel ref="carousel" v-model="index" :effect="effect" :autoplay="auto" :interval="interval" :duration="durations[effect]" height="190px">
      <k-carousel-item v-for="color in colors" :key="color">
        <img decoding="async" loading="lazy" :src="'/demo/sakura-cel-' + color + '-small.webp'" :alt="color"/>
      </k-carousel-item>
    </k-carousel>
  </k-space>`, model),
  variant('非循环切换', `
  <k-carousel v-model="value" height="140px" :loop="false" :indicators="false">
    <k-carousel-item v-for="n in 3" :key="n"><k-frame tone="primary" background="pale">第 {{ n }} 幕</k-frame></k-carousel-item>
  </k-carousel>
  <k-text>{{ value + 1 }} / 3</k-text>`, 0)
]
