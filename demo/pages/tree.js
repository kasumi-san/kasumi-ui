import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
    <k-input v-model="filter" placeholder="搜索节点" prefix-icon="search" clearable/>
    <k-tree v-model="keys" :data="data" :filter="filter" show-checkbox default-expand-all/>
    <k-text tone="info">已选键：{{ keys.join('、') || '无' }}</k-text>
  </k-space>`, function treeDemo() {
    const filter = ref('')
    const keys = ref([2])
    const data = [
      { id: 1, label: '基础组件', children: [{ id: 2, label: '按钮' }, { id: 3, label: '标签' }] },
      { id: 4, label: '表单组件', children: [{ id: 5, label: '输入框' }, { id: 6, label: '选择器' }, { id: 7, label: '禁用项', disabled: true }] }
    ]
    return { keys, data, filter }
  }),
  variant('父子节点独立勾选', `
  <k-tree v-model="value" check-strictly show-checkbox default-expand-all
    :data="[{id:1,label:'相册',children:[{id:2,label:'春日'},{id:3,label:'夏夜'}]}]"/>
  <k-text>选中 ID：{{ value.join('、') || '无' }}</k-text>`, [2])
]
