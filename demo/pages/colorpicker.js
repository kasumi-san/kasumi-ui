import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space><k-color-picker v-model="color" clearable/><k-icon name="heart" :color="color" :size="28"/></k-space>`, function colorsDemo() {
    const color = ref('#397afa')
    return { color }
  }),
  variant('自定义预设色', `
  <k-space>
    <k-color-picker v-model="value" :colors="['#186B65','#924A79','#56449A']"/>
    <strong :style="{color:value}">预览文本 · {{ value }}</strong>
  </k-space>`, '#186B65')
]
