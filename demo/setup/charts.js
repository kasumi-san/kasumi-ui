import { computed, onBeforeUnmount, ref } from 'vue'
import { section } from '../sections.js'

/** 为指定图形与初值创建可独立复制的示例状态，返回模板绑定。 */
function controls(kind, defaults) {
  const chart = ref(null), turn = ref(0), replay = ref(0), message = ref('')
  const options = ref({ ...defaults })
  const hidden = ref([])
  const fixed = ref(false), custom = ref(false)
  const downloads = new Map()
  /** 释放下载地址及其延迟任务，入参为对象 URL，无返回值。 */
  function release(url) {
    clearTimeout(downloads.get(url))
    URL.revokeObjectURL(url)
    downloads.delete(url)
  }
  onBeforeUnmount(() => { for (const url of downloads.keys()) release(url) })
  const dataset = computed(() => {
    const names = ['春','夏','秋','冬','新年']
    const values = [50,30,20,40,65].map((v,i) => 10 + (v + turn.value * (i + 3) * 7) % 85)
    const palette = custom.value ? ['#935cde','#ef7062','#2c94ad','#ecae31','#39aa80'] : []
    const range = fixed.value ? { min: 20, max: 80 } : {}
    if (kind === 'sparkline') return { palette, ...range, data: values }
    if (['pie-chart','donut-chart'].includes(kind)) return { palette, data: values.map((value,id) => ({ id, name: names[id], value })) }
    const other = values.map(v => 100 - v)
    if (kind === 'line-chart' || kind === 'area-chart') other[2] = null
    const series = [{ id: 0, name: '霞', data: values }, { id: 1, name: '凛', data: other }]
    return kind === 'radar-chart' ? { palette, series, indicators: names.map(name => ({ name, max: 100 })) } : { palette, ...range, series, categories: names }
  })
  /** 清除本例所有调整，无入参和返回值。 */
  function reset() {
    options.value = { ...defaults }
    hidden.value = []
    fixed.value = custom.value = false
    message.value = ''
    turn.value = 0
    replay.value++
  }
  /** 根据文件类型下载当前图表，返回完成任务并显示失败原因。 */
  async function download(type) {
    try {
      const blob = await chart.value[`export${type}`]()
      const link = document.createElement('a')
      link.download = `${kind}.${type.toLowerCase()}`
      link.href = URL.createObjectURL(blob)
      const url = link.href
      downloads.set(url, setTimeout(() => release(url), 1000))
      link.click()
      message.value = `已生成 ${link.download}`
    } catch (error) { message.value = `导出失败：${error.message}` }
  }
  return { chart, options, dataset, turn, replay, message, hidden, fixed, custom, reset, download }
}

/** 按页面 ID 组合本图适用的表单与代码，返回预览和独立 SFC。 */
export function playground(kind) {
  const spark = kind === 'sparkline', round = ['pie-chart','donut-chart'].includes(kind)
  const defaults = { width: '100%', height: spark ? 48 : 320, tone: 'primary', showLabel: false, tooltip: !spark, animation: true, duration: 600, updateDuration: 300 }
  if (!spark) Object.assign(defaults, { legend: true, legendPosition: 'bottom' })
  if (!spark && !round) Object.assign(defaults, { grid: true, axis: true })
  if (round) Object.assign(defaults, { clockwise: true, startAngle: 0, padAngle: 0 })
  if (kind === 'donut-chart') Object.assign(defaults, { innerRadius: .65 })
  if (kind === 'bar-chart') Object.assign(defaults, { horizontal: false, radius: 4 })
  if (kind === 'radar-chart') Object.assign(defaults, { levels: 5 })
  if (['bar-chart','area-chart'].includes(kind)) defaults.stacked = false
  if (!round && kind !== 'bar-chart') {
    defaults.fillOpacity = .25
    if (!spark) defaults.showPoint = true
    if (kind !== 'radar-chart') Object.assign(defaults, { smooth: false, area: kind === 'area-chart', gradient: true, connectNulls: false })
  }
  if (spark) defaults.showLast = true
  const names = { animation: '动画', tooltip: '提示', legend: '图例', showLabel: '标签', grid: '网格', axis: '轴', showPoint: '标记', smooth: '平滑', area: '填充', gradient: '渐变', connectNulls: '连接缺失', showLast: '末点', stacked: '堆叠', horizontal: '横向', clockwise: '顺时针', duration: '入场 ms', updateDuration: '更新 ms', height: '高度 px', radius: '圆角', levels: '层数', innerRadius: '内径比', fillOpacity: '透明度', startAngle: '起始角', padAngle: '间隔角' }
  const switches = [], numbers = []
  for (const [key,value] of Object.entries(defaults)) {
    if (typeof value === 'boolean') switches.push(`<k-switch v-model="options.${key}">${names[key]}</k-switch>`)
    if (typeof value === 'number') {
      const [min,max,step] = ({ height: [spark ? 32 : 200,600,8], levels: [1,20,1], innerRadius: [0,.95,.05], fillOpacity: [0,1,.05], startAngle: [-360,360,15], padAngle: [0,30,1], radius: [0,30,1] })[key] ?? [0,5000,100]
      numbers.push(`<label>${names[key]} <k-input-number v-model="options.${key}" :min="${min}" :max="${max}" :step="${step}"/></label>`)
    }
  }
  const item = section('交互、动效与导出', `
  <k-${kind} ref="chart" :key="replay" v-bind="{...options,...dataset}" ${spark ? '' : 'v-model:hidden-ids="hidden"'}
    @item-click="message = ($event.category ?? $event.name) + '：' + ($event.value ?? '—')"/>
  <div style="display:grid;gap:16px;grid-template-columns:minmax(0,1fr);margin-top:16px;border-top:1px solid var(--k-line);padding-top:16px">
  <k-space>${switches.join('\n    ')}
    <k-switch v-model="custom">自定义色板</k-switch>
    ${round || kind === 'radar-chart' ? '' : '<k-switch v-model="fixed">裁剪到 20–80</k-switch>'}
  </k-space>
  <k-space>${numbers.join('\n    ')}</k-space>
  <k-space>
    宽度 <k-segmented v-model="options.width" :options="['60%','80%','100%']"/>
    配色 <k-select v-model="options.tone" style="width:125px" aria-label="配色" :options="['primary','success','warning','danger','info','dark'].map(value=>({label:value,value}))"/>
    ${spark ? '' : '图例 <k-segmented v-model="options.legendPosition" :options="[\'top\',\'bottom\']"/>'}
    ${kind === 'donut-chart' ? '<k-input v-model="options.centerText" placeholder="中心文字" clearable/>' : ''}
  </k-space>
  <k-space>
    <k-button tone="primary" @click="turn++">更新数据</k-button><k-button @click="reset">恢复默认</k-button>
    <k-button @click="replay++">重播动画</k-button>
    <k-button @click="download('SVG')">导出 SVG</k-button><k-button @click="download('PNG')">导出 PNG</k-button>
  </k-space>
  <p v-if="!options.animation">动画已关闭，数据立即更新。</p>
  <div v-if="message" role="status">{{ message }}</div>
  </div>`)
  item.view.setup = () => controls(kind, defaults)
  const args = `'${kind}', ${JSON.stringify(defaults, null, 2)}`
  item.code = `<script setup>\nimport { computed, onBeforeUnmount, ref } from 'vue'\n${controls.toString()}\nconst { chart, options, dataset, turn, replay, message, hidden, fixed, custom, reset, download } = controls(${args})\n</script>\n\n${item.code}`
  return item
}
