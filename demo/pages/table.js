import { reactive, ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical>
  <k-space>
    <k-switch v-model="style.stripe">斑马纹</k-switch><k-switch v-model="style.border">边框</k-switch>
    <k-switch v-model="style.small">紧凑</k-switch><k-switch v-model="style.empty">空数据</k-switch>
  </k-space>
  <k-text>已选择 {{ selected.length }} 项</k-text>
  <k-table v-model:selection="selected" :rows="style.empty ? [] : rows" :stripe="style.stripe" :border="style.border" :size="style.small ? 'small' : ''">
    <k-table-column type="selection" :width="50"/>
    <k-table-column prop="name" label="主题" sortable/>
    <k-table-column prop="type" label="类型"/>
    <k-table-column prop="status" label="状态"><template #default="{ row }"><k-tag :tone="row.tone">{{ row.status }}</k-tag></template></k-table-column>
  </k-table></k-space>`, function table() {
    const style = reactive({ stripe: true, border: false, small: false, empty: false })
    const selected = ref([])
    const rows = [
      { name: '晴空蓝', type: '默认主题', status: '可用', tone: 'primary' },
      { name: '樱花粉', type: '可选主题', status: '可用', tone: 'success' },
      { name: '蜜柑橙', type: '可选主题', status: '可用', tone: 'success' },
      { name: '薄荷绿', type: '可选主题', status: '可用', tone: 'success' }
    ]
    return { selected, rows, style }
  }),
  variant('列配置与空状态', `
  <k-switch v-model="value">只看未读</k-switch>
  <k-table size="small" border empty-text="所有消息均已读" :rows="value ? [] : [{title:'活动通知',status:'已读'}]"
    :columns="[{key:'title',label:'消息'},{key:'status',label:'状态',align:'right'}]"/>`, false)
]
