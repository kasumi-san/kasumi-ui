import { variant } from '../sections.js'

export default [
  variant('统计摘要', `
  <k-card><k-statistic title="今日访问" :value="420"/><k-sparkline smooth area :data="[120,230,180,350,420]"/></k-card>`),
  variant('表格内趋势', `
  <k-table :rows="[{name:'首页',trend:[2,5,3,6]},{name:'详情',trend:[5,4,7,6]}]">
    <k-table-column prop="name" label="页面"/>
    <k-table-column label="趋势"><template #default="{row}"><k-sparkline :data="row.trend" :width="80" :height="32"/></template></k-table-column>
  </k-table>`)
]
