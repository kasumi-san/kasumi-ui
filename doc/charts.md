# Kasumi UI 图表使用指南

只需要一张图，复制[第一张图](#第一张图)即可。要使用演示站的整页示例，先看[全局注册](#全局注册)。需要把任务交给 AI，可直接复制[图表接入速查](#图表接入速查)中的提示词。

## 第一张图

1. 准备一个 Vue 3.5 项目。若还没有，用 `npm create vite@latest my-dashboard -- --template vue` 创建，进入 `my-dashboard` 后运行 `npm install`。
2. 按 [README 安装说明](../README.md#快速开始) 安装带图表的 Kasumi UI。**npm 发布的 `0.1.2` 不含图表**，当前源码可用 `npm pack` 生成本地安装包。本模块不需要 ECharts 或其他绘图库。
3. 将下面的内容保存为 `src/App.vue`，启动 `npm run dev`。使用已有项目时，也可另存为 `Visits.vue` 并在页面中引入。

```vue
<script setup>
import { ref } from 'vue'
import { KLineChart } from '@kasumi-san/kasumi-ui/charts'
import '@kasumi-san/kasumi-ui/style.css'
import '@kasumi-san/kasumi-ui/styles/charts.css'

const days = ['周一', '周二', '周三']
const visits = ref([120, 180, 150])
</script>

<template>
  <KLineChart title="每日访问量" :height="260" :categories="days"
    :series="[{ name: '访问量', data: visits }]" smooth />
  <button type="button" @click="visits[2] += 10">周三增加 10 次访问</button>
</template>
```

你应该看到三个点。把鼠标移到周二会显示 `180`；点击按钮后周三从 `150` 变为 `160`。只需更新 Vue 数据，组件会自动重绘。Vue 模板中 `:height="260"` 传的是数字，`height="260px"` 传的是 CSS 长度；数组和对象前也要写 `:`。

## 选哪种图

| 想展示什么 | 组件 | 最少要传什么 |
|---|---|---|
| 每日访问量变化 | `KLineChart` 折线图 | `categories` + `series` |
| 多个渠道的数量对比 | `KBarChart` 柱状图 | `categories` + `series` |
| 数量趋势与累计构成 | `KAreaChart` 面积图 | `categories` + `series`，累计加 `stacked` |
| 各渠道占比 | `KPieChart` 饼图 | `data`：名称和数量的对象数组 |
| 占比和中心总数 | `KDonutChart` 环形图 | 同饼图，传原始数量即可 |
| 角色的多个属性 | `KRadarChart` 雷达图 | `indicators`（至少三项）+ `series` |
| 表格单元格内的趋势 | `KSparkline` 迷你趋势图 | `data`：数字数组 |

## 全局注册

上面的局部导入和下面的全局注册**选一种即可**。如果要直接复制演示站中的组件标签，建议在 `src/main.js` 一次性注册主库和图表插件。样式也只需引入一次。已有 `app` 时，在它的 `mount` 之前追加缺少的 `.use(...)`，不要重复创建应用。

```js
import { createApp } from 'vue'
import App from './App.vue'
import Kasumi from '@kasumi-san/kasumi-ui'
import Charts from '@kasumi-san/kasumi-ui/charts'
import '@kasumi-san/kasumi-ui/style.css'
import '@kasumi-san/kasumi-ui/styles/charts.css'

createApp(App).use(Kasumi).use(Charts).mount('#app')
```

只用图表、不用 `KCard` 等主库组件时，可以省去 `import Kasumi` 和 `.use(Kasumi)`，仍要保留两份样式。以下示例均假设已全局注册。

## 七种图表的最小用法

把下面的内容放进 `App.vue`。实际使用时只保留需要的标签及对应数据即可。前三种图可以共用同一份数据，切换组件名即可改变图形。

```vue
<script setup>
const days = ['周一', '周二', '周三']
const series = [
  { id: 'web', name: '网页', data: [12, 18, 15] },
  { id: 'app', name: '应用', data: [8, 10, 14], tone: 'success' }
]
const sources = [
  { id: 'web', name: '网页', value: 45 },
  { id: 'app', name: '应用', value: 32 }
]
const stats = [{ name: '力量', max: 100 }, { name: '速度', max: 100 }, { name: '防御', max: 100 }]
</script>

<template>
  <KLineChart title="访问趋势" :categories="days" :series="series" />
  <KBarChart title="渠道对比" :categories="days" :series="series" horizontal />
  <KAreaChart title="合计访问量" :categories="days" :series="series" stacked />
  <KPieChart title="渠道占比" :data="sources" show-label />
  <KDonutChart title="总访问量" :data="sources" :inner-radius="0.7" />
  <KRadarChart title="角色属性" :indicators="stats" :series="[{ name: '霞', data: [80, 65, 90] }]" />
  <KSparkline aria-label="网页趋势" :data="[12, 18, 15]" :width="100" :height="36" tooltip />
</template>
```

`series` 即一组或多组数据，每组的 `data` 和横轴标签按位置对应。上例周二网页访问量为 18，应用访问量为 10，堆叠后为 28。环形图的中心总数为 77；点图例隐藏「网页」，总数变成 32。

### 把接口返回的对象数组转成图表数据

假设接口返回 `[{ day: '周一', visits: 120 }, { day: '周二', visits: null }]`。用同一份有序列表生成横轴和数据，缺失值保留位置，不要先过滤掉空值。

```js
import { computed, ref } from 'vue'

const rows = ref([]) // 接口成功后赋值：rows.value = 返回的数组
const categories = computed(() => rows.value.map(row => row.day))
const series = computed(() => [{
  id: 'visits', name: '访问量',
  data: rows.value.map(row => Number.isFinite(row.visits) ? row.visits : null)
}])
```

在模板中传 `:categories="categories" :series="series"`。接口若返回数字字符串，请先判断空值，再转换为有限数字。`0` 是真实值，`null` 是缺失值。

## 公共契约

- `width`、`height` 数字为 px，字符串为 CSS 长度，默认 100% × 320，迷你图高 48。百分比高度要求父级有高度。`title`、`ariaLabel` 默认空，无障碍名称按 ariaLabel、标题、类型回退。空态用 `emptyText`（暂无数据）或 `#empty`。
- `showLabel` 默认 false，空间不足跳过标签。`valueFormatter(value, context)` 返回文本，只影响显示；缺失显示 —。`legend` 默认多系列与饼环开启，`legendPosition` 默认 bottom，可选 top；迷你图没有图例。
- 条目的 CSS `color`、条目 `tone`、组件 `palette` 颜色数组、组件 `tone` 首色及主题色板依次回退，色板按原始下标循环。支持 primary、success、warning、danger、info、dark，局部主题与深色继承 CSS 变量，背景透明。
- `series` 是 `{ id?, name, data, color?, tone? }[]`，data 为数值或 null 数组。系列与扇区使用唯一数字或字符串 id，默认原始下标，重排请显式传入；冲突警告并自动改用未占用的标识。名称可重复。类别轴 `categories` 为字符串或数字数组，按下标匹配，超长截断，短缺、非有限数与非数字视为缺失。全零仍有效。

## 图形选项

| 组件 | 输入与行为 |
|---|---|
| KLineChart | categories + series。`smooth` 平滑、`connectNulls` 跨缺失连接、`area` 填充默认关，`showPoint`、`gradient` 渐变默认开，`fillOpacity` 默认 0.25。独立点总是标出。 |
| KAreaChart | 同折线，area 默认开启。`stacked` 默认关，开启后正负分开堆叠，各段沿下边界闭合。 |
| KBarChart | categories + series。`horizontal` 横向、`stacked` 正负分堆默认关，自动域含零。`radius` 仅外端圆角，默认 4px。缺失保留槽位。 |
| KPieChart | `data` 为 `{id?,name,value,color?,tone?}[]`；忽略负数与非有限数，零仅保留图例，总和为零为空。`startAngle` 从顶部起算、`padAngle` 间隔均为度，默认 0；`clockwise` 默认 true。默认标签为百分比。 |
| KDonutChart | 同饼图；`innerRadius` 内外半径比默认 0.65，限制 0–0.95；`centerText` 默认可见总和，可传数字或字符串。 |
| KRadarChart | `indicators: {name,max?}[]` 至少三轴，配 series。每轴从零到指定正上限或全部有效组最大值（至少 1），越界绘制到边缘。缺失、负值或无效轴跳过整组并警告。`levels` 默认 5 层（1–20），showPoint 默认开、fillOpacity 默认 0.25。 |
| KSparkline | 单序列 `data`，可选 categories 默认从 1 编号。沿用折线的 smooth、connectNulls、area、gradient、fillOpacity；`showLast` 默认开；恒值居中，无轴。 |

折线、面积、柱与雷达的 `grid`、`axis` 分别控制网格与轴文字，默认开启。前三种与迷你图可指定 `min`、`max` 裁剪显示，非法范围回退自动域。透明度限制为 0–1。建议为长图例和密集雷达指标增加高度。

`src/charts/model.js` 归一化和分堆，`geometry.js` 计算路径，`layout.js` 预留标题图例，`scene.js` 生成 SVG 与原始值对应表。共享路径用水平切线限制过冲，整圆分成两弧避免起终点重合。首次 SSR 使用数字尺寸或 640 × 默认高度和 Vue useId；挂载后 ResizeObserver 跟随实际容器，零宽暂留上次布局。多应用同页应分别配置 Vue `app.config.idPrefix`。

## 交互与动效

图例默认可以点击，无需写事件。只有需要从外部读取或重置显隐状态时才绑定 `v-model:hidden-ids`。下面是完整的 `App.vue` 示例：

```vue
<script setup>
import { ref } from 'vue'
const hidden = ref([])
const selected = ref('请点击扇区')
const sources = [{ id: 'web', name: '网页', value: 60 }, { id: 'app', name: '应用', value: 40 }]
</script>

<template>
  <KDonutChart v-model:hidden-ids="hidden" :data="sources" @item-click="selected = $event.name">
    <template #tooltip="{ name, value, percent }">{{ name }}：{{ value }}（{{ percent.toFixed(1) }}%）</template>
  </KDonutChart>
  <p>{{ selected }}</p>
  <button type="button" @click="hidden = []">恢复全部渠道</button>
</template>
```

- `hidden` 用 `ref([])` 初始化。除迷你图外，`hiddenIds` 传数组时受控，未传时内部维护。点击图例或聚焦图例按 Enter、空格，发出 `update:hiddenIds` 和 `legend-change({ id, visible, hiddenIds })`。全部隐藏仍可点图例恢复。堆叠与数值轴、百分比和中心总和按可见数据重算；雷达自动上限始终参考全部有效系列，避免比较尺度漂移。
- `tooltip` 迷你图默认 false，其余 true。折线、面积和雷达按类别或指标汇总，其余按图元或点。`item-click`、`item-hover` 及 `valueFormatter` 的上下文是 `{ id, name, seriesIndex, dataIndex, category, value, percent, color }`，下标从 0 起且基于原数组，不适用为 null；percent 为可见总数的 0–100 百分比，color 是 CSS 颜色表达式。移出时 hover 传 null。`#tooltip` 还提供 `items` 上下文数组。格式化器只处理非缺失值。
- 悬停、轻点或聚焦画布后按方向键选择；首次方向键进入第一项，左右逐项，上下跨系列，Enter 触发点击，Esc、外部点击或滚动关闭。SVG 描述提供等价文本。提示用原生手动 Popover 进入浏览器顶层，移动事件每帧合并，覆盖层独立于静态图元。
- `animation` 默认 true。`duration` 入场 600ms、`updateDuration` 更新 300ms；非有限数用默认值，非正数立即结束。遵循主题页减少动画设置。Web Animations 仅覆盖展示属性，数据改变时从当前渲染位置过渡到最新值；类别、方向或尺寸变化时直接切换。密集曲线省略常驻点，保留全部路径和提示数据。

## 导出

`exportSVG()` 和 `exportPNG()` 生成文件内容，**不会自己触发下载**。在全局注册后，可将以下内容放到 `App.vue` 中：

```vue
<script setup>
import { ref } from 'vue'
const chart = ref(null)
const error = ref('')

/** 根据格式下载当前图表，返回异步下载任务。 */
async function download(format) {
  error.value = ''
  try {
    const blob = format === 'png'
      ? await chart.value.exportPNG({ pixelRatio: 2, background: 'var(--k-surface)' })
      : await chart.value.exportSVG()
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `visits.${format}`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  } catch (e) {
    error.value = `导出失败：${e.message}`
  }
}
</script>

<template>
  <KBarChart ref="chart" :categories="['周一', '周二']" :series="[{ name: '访问量', data: [12, 18] }]" />
  <button type="button" @click="download('png')">下载 PNG</button>
  <button type="button" @click="download('svg')">下载 SVG</button>
  <p v-if="error" role="alert">{{ error }}</p>
</template>
```

实例方法返回 `Promise<Blob>`，分别为 `image/svg+xml`、`image/png`。默认透明，background 可用 CSS 颜色；pixelRatio 默认 2，限制 1–4。下载时用 `URL.createObjectURL(blob)` 生成链接，触发下载后由调用方回收该地址。

SVG 使用实际布局尺寸，复制最终图元（包含标题、图例、文字、内部渐变及裁剪），固化当前主题色和字体族，排除提示及焦点；字体文件不内嵌。PNG 仅在导出期间用离屏 Canvas 栅格化相同快照。失败时按 `error.message` 区分 `CHART_UNMOUNTED` 未挂载或已卸载、`CHART_SIZE` 无有效尺寸、`CHART_EMPTY` 无可见数据、`CHART_BACKGROUND` 颜色非法、`CHART_UNSUPPORTED` 缺浏览器 API、`CHART_ENCODING` 编解码失败。

## 常见问题

| 现象 | 先检查这里 |
|---|---|
| 构建报找不到 `/charts` | 在使用方项目执行 `node -p "require.resolve('@kasumi-san/kasumi-ui/charts')"`。若缺少 `src/charts.js`，先安装包含图表的包。不要另装名为 `charts` 的包。 |
| 控制台提示无法解析 `KLineChart` | 仅 `.use(Kasumi)` 不够。局部命名导入，或在 `mount` 前 `.use(Charts)`。 |
| 图表看起来只有一小块或缺色 | 核对主样式和图表样式；先用 `:height="300"` 验证。`height="100%"` 要求外层有明确高度。 |
| 显示暂无数据或线条断开 | 检查 `:series` 和 `:data` 是否传反、是否传了数字字符串、`categories` 是否为空。雷达图每组至少三维且不能缺值，饼环总和须大于 0。 |
| 点击图例没有变化 | 传固定 `:hidden-ids="[]"` 会进入受控模式。删掉它，或使用 `v-model:hidden-ids="hidden"` 和 `ref([])`。 |
| 复制示例后看不到按钮或卡片 | 演示页组合示例还使用 `KButton`、`KCard` 等基础组件，请按全局注册示例同时安装两个插件。 |

## 图表接入速查

下面这段可直接交给代码助手，将最后一句改成你的需求：

```text
在现有 Vue 3.5 项目中使用 Kasumi UI。先检查 @kasumi-san/kasumi-ui/charts 可以解析。
优先在 <script setup> 从该子路径命名导入实际用到的组件，不从主入口导入图表。
确保已引入 @kasumi-san/kasumi-ui/style.css 和 @kasumi-san/kasumi-ui/styles/charts.css。
如果入口已 app.use(Charts)，复用已有全局注册。不要重复 mount 或安装第三方绘图库。
KLineChart / KAreaChart / KBarChart：:categories="['一','二']" :series="[{name:'访问',data:[10,20]}]"。
KPieChart / KDonutChart：:data="[{name:'网页',value:60},{name:'应用',value:40}]"。
KRadarChart：:indicators="[{name:'力'},{name:'速'},{name:'防'}]" :series="[{name:'角色',data:[8,6,7]}]"。
KSparkline：:data="[10,20,15]"。传有限数字；折线数据缺失用 null，保留 0。
使用 Vue 的响应式数据更新图形，不调用 init、setOption 或手动 resize。图元点击用 @item-click。
请给我一个能直接运行的 .vue 页面，展示周一至周三的访问量 120、180、150，并可点击更新周三的数据。
```
