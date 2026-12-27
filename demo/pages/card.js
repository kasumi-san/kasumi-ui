import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-row :gap="8">
    <k-col v-for="shadow in ['never','hover','always']" :key="shadow" :span="8" :mobile="24">
      <k-card title="晴空日记" :shadow="shadow" :padding="16">
        海风拂过，樱花在蓝天下飘落。<template #footer>阴影 · {{ shadow }}</template>
      </k-card>
    </k-col>
  </k-row>`),
  variant('页眉与操作区', `
  <k-card :padding="16" shadow="hover">
    <template #header>阅读清单 <k-tag>{{ value ? '已收藏' : '未收藏' }}</k-tag></template>
    老车站的约定
    <template #footer><k-button icon="star" size="small" @click="value = !value">{{ value ? '取消收藏' : '加入收藏' }}</k-button></template>
  </k-card>`, false)
]
