# 数据可视化

在 Vue 3.5 应用中引入主样式后，按 [README](../README.md) 注册 Charts，或只 `import { KLineChart } from '@kasumi-san/kasumi-ui/charts'` 并加载 `@kasumi-san/kasumi-ui/styles/charts.css`。七个命名导出均可在 `<script setup>` 局部使用，无额外运行依赖。

```vue
<KLineChart title="访问量" :categories="['一','二','三','四']"
  :series="[{ id: 0, name: '访问', data: [12, 23, null, 35] }]" smooth area />
```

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
