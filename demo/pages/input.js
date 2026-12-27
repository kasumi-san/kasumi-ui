import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
    <k-input v-model="name" placeholder="请输入昵称" aria-label="昵称" clearable prefix-icon="edit" />
    <k-input size="small" placeholder="小型输入框" suffix-icon="search" aria-label="小型输入框"/>
    <k-input disabled placeholder="禁用状态" aria-label="禁用状态"/>
    <k-textarea v-model="bio" placeholder="写一句自我介绍" aria-label="自我介绍" rows="3" maxlength="80" show-count clearable/>
    <k-text>{{ name || '访客' }}：{{ bio || '你好，Kasumi！' }}</k-text>
  </k-space>`, function inputs() {
    const name = ref('')
    const bio = ref('')
    return { name, bio }
  }),
  variant('多行输入与计数', `
  <k-textarea v-model="value" :rows="4" :maxlength="80" show-count placeholder="写下今天的心情"/>`, '今天的晚霞很漂亮。')
]
