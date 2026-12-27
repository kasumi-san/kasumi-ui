import model from '../setup/transfer.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-transfer v-model="selected" :data="data" filterable :titles="['全部花卉','我的花园']"/>`, model),
  variant('初始选中与锁定项', `
  <k-transfer v-model="value" :titles="['待分配','已分配']"
    :data="[{key:1,label:'读取',disabled:true},{key:2,label:'编辑'},{key:3,label:'发布'}]"/>`, [1, 2])
]
