import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-dropdown @command="command = $event">
      <k-button tone="primary">更多操作 <k-icon name="down"/></k-button>
      <template #dropdown><k-dropdown-menu>
        <k-dropdown-item command="编辑" icon="edit">编辑</k-dropdown-item>
        <k-dropdown-item command="收藏" icon="star">收藏</k-dropdown-item>
        <k-dropdown-item disabled divided command="删除" icon="trash">删除</k-dropdown-item>
      </k-dropdown-menu></template>
    </k-dropdown>
    当前操作：{{ command }}
  </k-space>`, function dropdownDemo() {
    const command = ref('无')
    return { command }
  }),
  variant('悬停展开', `
  <k-dropdown trigger="hover" placement="top" @command="value = $event">
    <k-button>排序：{{ value }}</k-button>
    <template #dropdown><k-dropdown-menu>
      <k-dropdown-item command="最新">最新</k-dropdown-item><k-dropdown-item command="最热">最热</k-dropdown-item>
    </k-dropdown-menu></template>
  </k-dropdown>`, '最新')
]
