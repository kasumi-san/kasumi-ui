import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-button tone="primary" @click="open = true">打开对话框</k-button>
    <k-button @click="custom = true">自定义页脚</k-button>
    <k-text v-if="saved" tone="success">已保存</k-text>
  </k-space>
  <k-dialog v-model="open" draggable title="保存设置" confirm-text="保存" @confirm="saved = true">可拖动标题栏。是否保存当前设置？</k-dialog>
  <k-dialog v-model="custom" title="自定义对话框" width="500px" :show-close="false">
    可以使用插槽替换操作按钮。<template #footer="{ close }"><k-button tone="primary" @click="close">我知道了</k-button></template>
  </k-dialog>`, function dialog() {
    const open = ref(false)
    const custom = ref(false)
    const saved = ref(false)
    return { open, custom, saved }
  }),
  variant('点击遮罩关闭', `
  <k-button @click="value = true">打开预览</k-button>
  <k-dialog v-model="value" title="预览" close-on-click-modal width="560px">点击弹窗外部即可关闭。</k-dialog>`, false)
]
