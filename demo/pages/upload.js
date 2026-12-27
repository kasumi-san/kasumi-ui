import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-upload drag multiple accept="image/*" :limit="3" :max-size="5242880" :auto-upload="false"
    @error="error => status = error.message" @exceed="status = '最多 3 张图片'" @change="files => status = '已选择 ' + files.length + ' 张图片'">
    选择图片<template #tip><k-text tone="info">本地选择演示 · 最多 3 张，每张 5MB · {{ status }}</k-text></template>
  </k-upload>`, function uploadDemo() {
    const status = ref('尚未选择')
    return { status }
  }),
  variant('单个 PDF 文件', `
  <k-upload accept=".pdf" :limit="1" :auto-upload="false" @exceed="KMessage.warning('请先移除原文件')">
    选择 PDF<template #tip>仅选择一个文件，保留在本地</template>
  </k-upload>`)
]
