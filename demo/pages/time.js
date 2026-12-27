import model from '../setup/time.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space><k-time-picker v-model="time" clearable :step="5"/><k-time-picker v-model="precise" seconds/></k-space>`, model),
  variant('每刻钟预约', `
  <k-space><k-time-picker v-model="value" :step="15"/><k-tag>预约时间 {{ value }}</k-tag></k-space>`, '09:30')
]
