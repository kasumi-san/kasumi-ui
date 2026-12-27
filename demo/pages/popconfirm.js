import { KMessage } from '../../src/services.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-popconfirm title="确定删除此项？" @confirm="KMessage.success('已确认删除')">
    <k-button tone="danger" plain>删除</k-button>
  </k-popconfirm>`, function confirm() {
    return { KMessage }
  }),
  variant('确认与取消事件', `
  <k-space>
    <k-popconfirm title="要发布草稿吗？" confirm-text="发布" cancel-text="暂存" @confirm="value = '已发布'" @cancel="value = '已暂存'">
      <k-button>处理草稿</k-button>
    </k-popconfirm>{{ value }}
  </k-space>`, '待处理')
]
