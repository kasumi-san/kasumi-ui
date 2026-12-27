# 组件契约

通过 `npm install /绝对路径/kasumi-ui` 在已有 Vue 3.5 项目中安装，入口文件中引入：

```js
import Kasumi, { setTheme } from 'kasumi-ui'
import 'kasumi-ui/style.css'
app.use(Kasumi)
setTheme('pink')
```

也可以从 `kasumi-ui/basic` 等模块导入命名组件，使用 Vue 渲染函数以兼容无编译器的运行时。各组仅依赖 Vue，feedback 的对话框另用 basic 的按钮。演示页不在发布清单中。CSS 入口按主题、组件组顺序引入；手动精简时保留 theme 和所用组的样式。

## 主题与基础

`setTheme(name, target = document.documentElement)` 设置 `data-k-theme`，返回 pink 或 blue（默认及未知值）。也可在容器直接设置该属性。用 `--k-primary`、`--k-soft`、`--k-line`、`--k-radius`、`--k-shadow` 定制品牌色、浅色、边线、圆角和阴影。其余语义色跨主题保持一致，便于识别状态。

- basic：KButton、KLink、KText、KTag、KAvatar 接受 tone（primary/success/warning/danger/info/dark）和 size（small/large，省略为常规）。按钮接受 plain、disabled、loading，后两项阻止点击；默认 type=button。链接传 href。KCard 接受 title 或 header 插槽，KDivider 可传分隔文字。内容均为默认插槽。
- layout：KSpace 自动换行；KContainer 与 KSpace 可传 vertical。用 KHeader、KAside、KMain、KFooter 分区。KRow 的 gap 是像素数，默认 12；KCol 的 span 为 1–24，默认 24，mobile 在宽度 ≤640px 时覆盖 span。按行使各列之和不超过 24。

## 表单与交互

以下双向绑定均为 `modelValue` 与 `update:modelValue`。布尔属性使用 `:属性="false"` 显式关闭。

- forms：均支持 disabled。KInput、KTextarea 回传字符串，原生属性透传。KSelect 的 options 为 `{label,value,disabled?}[]`，模型应匹配某项。KCheckbox、KSwitch 绑定布尔值；KRadio 绑定一组共享值，每项提供 value 与同组 name。KSlider 绑定数字，可传 min/max/step。
- data：KTable 的 columns 为 `{key,label}[]`，rows 为对象数组，以 id 或索引为键，列名插槽接收 `{row,index}`，空数据使用 empty 插槽。KProgress 接受 value（限制为 0–100）、tone。KBadge 的 count 大于 99 显示 99+，非正数隐藏。KCollapse 接受 title 和原生 open。
- navigation：KTabs 的 items 格式同 options，绑定当前 value，默认插槽接收 `{value}`。KPagination 接受总页数 pages，绑定从 1 开始的页码，长列表保留首尾和最多五个内部页。KBreadcrumb 使用直接子元素作为路径段。
- feedback：KAlert 接受 tone 和 closable，关闭后隐藏并触发 close。KTooltip 的 text 在悬停或聚焦时出现。KDialog 用布尔值双向绑定，title 作为标题，默认确定按钮触发 confirm 后请求关闭，Esc 或取消请求关闭；footer 插槽接收 `{close}`。采用原生 dialog 管理键盘焦点和遮罩。
- icons：KIcon 以 name 选择内置线性图形，size 为像素数（默认 18），颜色继承文字。`iconNames` 列出可用名称；未知名称显示网格。图标为装饰用途，仅图标按钮请提供 aria-label。
