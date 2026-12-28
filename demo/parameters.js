import { toneNames } from '../src/theme.js'

const size = ['size', 'small / default / large', '控件尺寸，省略为常规']
const tone = ['tone', toneNames.join(' / '), '主题色或状态色']
const itemTone = ['options[].tone', tone[1], '单项颜色优先于组级 tone']
const disabled = ['disabled', 'boolean', '禁用操作，默认 false']
const options = ['options', '{ label, value, disabled? }[]', '选项组数据，value 须唯一']
const gap = ['gap', 'number', '子项间距，单位 px']
const stage = [
  ['KNovelStage v-model', 'boolean', '开启全屏舞台，Esc 或右上角关闭'],
  ['KNovelStage label', 'string', '舞台的无障碍名称'],
  ['KNovelStage #default', 'slot', '放入选项、对话框或两者组合'],
  ['KNovelStage @open / @close', 'event', '舞台打开或关闭后触发']
]
const choice = [options, size, tone, itemTone, disabled,
  ['button / border', 'boolean', '显示为按钮或带边框的选项'],
  ['vertical', 'boolean', '组选项纵向排列'],
  ['name', 'string', '表单字段名称，组内共享']]

export const parameterColumns = [
  { key: 'name', label: '参数' }, { key: 'values', label: '类型 / 可选值' }, { key: 'detail', label: '说明' }
]

/** 按图形族返回该组件实际支持的参数行。 */
function chartRows(kind) {
  const spark = kind === 'spark', round = ['pie', 'donut'].includes(kind), radar = kind === 'radar'
  const rows = [tone, ['palette', 'string[]', '按原始顺序循环的 CSS 色板'], ['width / height', 'number | string', `默认 100% / ${spark ? 48 : 320}，数字为 px`],
    ['title / ariaLabel', 'string', '可见标题与无障碍名称'], ['emptyText / #empty', 'string / slot', '无数据时显示，默认暂无数据'],
    ['showLabel', 'boolean', '显示不重叠的数据标签，默认关闭'], ['valueFormatter', '(value, context) => string', '格式化显示值']]
  rows.push(['tooltip / #tooltip', 'boolean / slot', '迷你图默认关，其他开启；插槽接收当前项及 items'],
    ['animation', 'boolean', '默认开启，遵循减少动画偏好'], ['duration / updateDuration', 'number', '入场 600ms，更新 300ms'],
    ['@item-click / @item-hover', 'event', '原始数据上下文，移出 hover 为 null'], ['exportSVG / exportPNG', 'Promise<Blob>', '实例方法，可传 background，PNG 支持 pixelRatio'])
  if (!spark) rows.push(['legend / legendPosition', 'boolean / top | bottom', '多系列、饼环默认显示，默认置底'], ['v-model:hidden-ids / @legend-change', 'Array / event', '隐藏 ID 列表 / { id, visible, hiddenIds }'])
  if (round) rows.push(['data', '{id?,name,value,color?,tone?}[]', '非负有限数，零值不绘制'], ['clockwise', 'boolean', '默认顺时针'], ['startAngle / padAngle', 'number', '起点和间隔，单位度，默认均为 0'])
  if (kind === 'donut') rows.push(['innerRadius / centerText', '0–0.95 / string | number', '默认 0.65 / 可见总数'])
  if (!round && !spark) rows.push(['series', '{id?,name,data,color?,tone?}[]', 'data 为数值或 null 数组'], ['axis / grid', 'boolean', '轴和网格默认开启'])
  if (radar) rows.push(['indicators', '{name,max?}[]', '至少三轴，正上限'], ['levels', '1–20', '网格层数，默认 5'])
  if (!round && !radar) rows.push(['categories', '(string | number)[]', spark ? '可选类别' : '类别轴'], ['min / max', 'number', '裁剪数值范围，默认自动'])
  if (spark) rows.push(['data', '(number | null)[]', '单条序列'], ['showLast', 'boolean', '默认标记末点'])
  if (kind === 'bar') rows.push(['horizontal', 'boolean', '默认纵向'], ['radius', 'number', '柱端圆角，默认 4px'])
  if (['bar', 'area'].includes(kind)) rows.push(['stacked', 'boolean', '正负分别累计，默认关闭'])
  if (['line', 'area', 'spark'].includes(kind)) rows.push(['smooth / connectNulls', 'boolean', '平滑 / 跨缺失连接，默认关闭'], ['area / gradient', 'boolean', '仅面积图默认填充，渐变默认开启'])
  if (!round && kind !== 'bar') {
    rows.push(['fillOpacity', '0–1', '填充透明度，默认 0.25'])
    if (!spark) rows.push(['showPoint', 'boolean', '标记数据点，默认开启'])
  }
  return rows
}

export const parameters = {
  anime: [
    ['KNovelStory', 'lines / v-model / saveKey / @end', '剧情列表、当前行、可选本地存档键和结束事件'],
    ['KBackground', 'pattern / particles / animated / intensity', '背景图案、粒子、动画开关、0 到 1 的浓度'],
    ['KDecoration', 'type / size', '图案与像素大小'],
    ['KCharacter / KMascot', 'src / name', '立绘地址与替代文本；看板娘支持 lines 与 v-model 台词索引'],
    ['KStatusBar / KAffinity', 'value / max / label', '当前进度、上限和说明'],
    ['KQuest / KReward / KDailyCheckIn', 'title / done / disabled / @claim', '业务侧确认后更新完成状态'],
    ['KCharacterSelect / KChapter / KSkillTree', 'options / v-model', '选项含 label、value、可选 src 与 disabled'],
    ['KClickEffect / KCursorEffect', 'type', 'sparkle 或 sakura；挂载后全页面生效']
  ],
  'line-chart': chartRows('line'), 'bar-chart': chartRows('bar'), 'area-chart': chartRows('area'),
  'pie-chart': chartRows('pie'), 'donut-chart': chartRows('donut'), 'radar-chart': chartRows('radar'), sparkline: chartRows('spark'),
  heading: [
    ['index / subtitle / decoration', 'string', '编号、副标题和标记 diamond / slash'],
    ['level', '1 / 2 / 3 / 4 / 5 / 6', '对应原生 h1 至 h6，默认 2，非法值回退到 2'],
    ['tone', tone[1], '竖线颜色，默认 primary，文字保持正文标题色'],
    ['marker', 'boolean', '显示左侧竖线，默认 true'],
    ['truncate', 'boolean', '宽度不足时单行省略，默认换行'],
    ['#default', 'slot', '标题内容']
  ],
  'novel-dialog': [
    ['opacity', 'number', '背景与边框不透明度 0–1，默认 0.93，不影响立绘和文字'],
    ['speaker', 'string', '角色名，省略时显示旁白'], ['text', 'string', '台词，保留换行'],
    ['portrait', 'string', '立绘图片地址，未传时不显示'], ['showPortrait', 'boolean', '显示已配置的立绘，默认 true'],
    ['portraitPosition', 'left / center / right', '立绘位于对话框上方，默认靠左'],
    ['flipPortrait', 'boolean', '左右翻转立绘，默认关闭'],
    ['portraitWidth', 'number / string', '立绘宽度，数字为像素，也可传 CSS 长度'],
    ['interval', 'number', '每字间隔，默认 45 毫秒，0 立即显示'],
    ['waitForChoice', 'boolean', '显示完毕后等待选项，隐藏花朵，不触发 next'],
    ['#default', 'slot', '在台词下放入自定义内容，接收 { done }'],
    ['@finish', 'event', '整句显示完成，包括点击补全'], ['@next', 'event', '整句显示后再次点击'], ...stage
  ],
  'novel-choices': [
    ['opacity', 'number', '选项背景与边框不透明度 0–1，默认 0.93，不影响文字'],
    ['options', 'array', '每项含 label、唯一 value 和可选 disabled、tone'],
    tone, itemTone,
    ['@select', 'event', '返回点击选项的 value'], ...stage
  ],
  scrollbar: [tone, ['height / maxHeight', 'number / string', '视口高度或最大高度，数值单位 px'],
    ['showStar', 'boolean', '显示滑块中央的星芒装饰，默认 true'],
    ['striped', 'boolean', '显示横纵滑块斜纹，默认 false'],
    ['size / minSize', 'number', '轨道粗细与滑块最小长度，默认 10 / 28px'], ['always', 'boolean', '有溢出时保持轨道可见'],
    ['horizontalWheel', 'boolean', '只有横向溢出时允许用纵向滚轮横移'], ['label', 'string', '滚动区的无障碍名称'],
    ['@scroll', 'event', '回传 scrollTop 与 scrollLeft'], ['scrollTo / setScrollTop / setScrollLeft', 'method', '按坐标或单轴定位'],
    ['update / wrapRef', 'method / HTMLElement', '手动更新或获取原生视口']],
  frame: [tone, ['variant', 'solid / dashed / dotted / double / gradient / pixel / corner / glow / none', '装饰边框'],
    ['padding / radius', 'number / string', '内边距、圆角'],
    ['shadow / background', 'boolean / string', '阴影与背景']],
  buttons: [disabled, ['vertical', 'boolean', '竖排按钮组']],
  segmented: [size, disabled, options, ['block', 'boolean', '等分宽度']],
  backtop: [['target', 'string / Element', '滚动容器，默认窗口'],
    ['visibilityHeight', 'number', '显示阈值，默认 200'],
    ['right / bottom', 'number', '右下间距，单位 px']],
  empty: [['title / description / icon', 'string', '标题、说明与图标'], tone],
  result: [['title / description / icon', 'string', '标题、说明与图标'], tone, ['#extra', 'slot', '操作区']],
  statistic: [['value / precision', 'number', '数值和小数位'],
    ['title / prefix / suffix', 'string', '说明、前后缀'],
    ['animated / duration', 'boolean / number', '数字滚动与毫秒时长']],
  timeline: [['reverse', 'boolean', '倒序显示'],
    ['timestamp / hollow', 'string / boolean', '时间线节点时间、空心'],
    ['KTimelineItem tone', tone[1], '节点颜色']],
  descriptions: [['column / border / vertical', 'number / boolean / boolean', '列数、边框与纵向样式'],
    ['label / span', 'string / number', '描述项标题、跨度']],
  carousel: [['v-model', 'number', '从 0 开始的索引'],
    ['height / effect', 'string', '高度与 slide 或 fade 效果'],
    ['autoplay / loop / indicators', 'boolean', '自动播放、循环和指示点'],
    ['interval', 'number', '自动切换开始时间之间的间隔，默认 4000ms，最小 500ms'],
    ['duration', 'number', '切换动画时长，slide 默认 400ms，fade 默认 260ms，0 立即切换']],
  image: [['src / alt / fit', 'string', '地址、描述、填充模式'], ['srcset / sizes', 'string', '缩略图候选地址与显示宽度'],
    ['lazy / preview', 'boolean', '懒加载和预览'], ['previewSrcList', 'string[]', '预览图集']],
  menu: [['v-model / defaultActive', 'string / number', '选中项或初始选中项'],
    ['mode', 'string', 'horizontal 横向多级弹出，短横线标记选中的顶层入口'],
    ['uniqueOpened', 'boolean', '纵向菜单独占展开，横向始终只展开当前路径'],
    ['defaultOpeneds', 'array', '默认展开分支，含各级祖先'],
    ['KMenuItemGroup', 'title / collapsible / defaultCollapsed', '分类标题、允许折叠、初始收起'],
    ['v-model:collapsed', 'boolean', '控制分类收起状态'],
    ['KSubMenu', 'index / icon / title', '可嵌套子菜单，索引全局唯一'],
    ['KMenuItem', 'index / icon / description / href', '菜单项、图标、副标题与链接']],
  dropdown: [['trigger / placement', 'string', 'click 或 hover，top 或 bottom'],
    ['hideOnClick', 'boolean', '选择后自动收起'],
    ['@command', 'event', '接收菜单项命令']],
  steps: [['active / vertical', 'number / boolean', '从零开始的步骤与排列方向'], ['@change', 'event', '点击时发送目标索引']],
  date: [['v-model / min / max', 'YYYY-MM-DD', '本地日期及可选范围'],
    ['disabledDate', 'function', '返回 true 时禁用当天'],
    ['clearable', 'boolean', '允许清除']],
  time: [['v-model', 'HH:mm 或 HH:mm:ss', '时间字符串'], ['step', 'number', '分钟步长'], ['seconds', 'boolean', '显示秒列']],
  colorpicker: [['v-model', '#RRGGBB', '六位十六进制颜色'], ['colors', 'string[]', '预设色板']],
  rate: [['max', 'number', '默认 5 星'], ['icon', 'string', '评分图标'], ['showScore / clearable', 'boolean', '显示分值或再次点击清空']],
  transfer: [['data', '{ key, label, disabled? }[]', '全部项目'], ['v-model', 'array', '右侧项目键'], ['filterable', 'boolean', '双栏独立过滤']],
  upload: [['action / httpRequest', 'string / function', '上传地址或异步发送函数'],
    ['accept / limit / maxSize', 'string / number / number', '类型、数量、单文件字节上限'],
    ['multiple / drag / autoUpload', 'boolean', '多文件、拖放、自动上传'],
    ['#default', 'slot', '替换按钮或整个拖拽区的提示文案'],
    ['submit / abort / clearFiles', 'method', '提交、中止、清空']],
  tree: [['data / nodeKey', 'array / string', '嵌套数据与唯一键名'],
    ['showCheckbox / checkStrictly', 'boolean', '复选和独立勾选'],
    ['filter', 'string', '匹配标签并保留父节点'],
    ['v-model / expandedKeys', 'array', '勾选键与展开键']],
  message: [['message', 'string', '正文'], tone, ['duration', 'number', '毫秒，0 表示常驻'], ['closeAll()', 'method', '关闭全部消息']],
  notification: [['title / message', 'string', '标题与正文'], tone, ['position', 'top-left / top-right / bottom-left / bottom-right', '通知位置'],
    ['duration', 'number', '毫秒，默认 4500']],
  messagebox: [['alert / confirm / prompt', 'Promise', '接收正文、标题和配置；取消时拒绝']],
  drawer: [['direction', 'left / right / top / bottom', '滑出方向'], ['size', 'CSS 长度', '默认 360px'], ['v-model', 'boolean', '控制显示']],
  popover: [['trigger', 'click / hover', '打开方式'], ['width', 'CSS 长度', '浮层宽度'], ['#reference', 'slot', '触发器']],
  popconfirm: [['title', 'string', '确认问题'], ['confirmText / cancelText', 'string', '按钮文案'], ['@confirm / @cancel', 'event', '用户选择']],
  form: [['model / rules', 'object', '字段模型与校验规则'], ['validateDebounce', 'number', 'change 校验延迟毫秒数，默认 0'],
    ['labelWidth / inline', 'CSS 长度 / boolean', '标签宽度和行内排列'],
    ['prop / required', 'string / boolean', 'KFormItem 的字段名与必填标记'],
    ['validate / resetFields', 'method', '执行校验或重置表单']],
  loading: [['mode', 'spinner / flower', '默认旋转圆环，flower 使用内置花朵'],
    ['loading', 'boolean', '默认 true，关闭后移除遮罩'],
    ['size', 'number', '图标边长，默认 32px'],
    ['fullscreen', 'boolean', '全屏遮罩'],
    ['text', 'string', '图标下方的提示文字'],
    ['#default', 'slot', '加载期间保留并遮罩的内容']],
  button: [size, tone, disabled,
    ['variant', 'classic / campus / sakura / comic / terminal', '单个按钮的设计风格，tech 等价于 terminal'],
    ['plain / text', 'boolean', '朴素或文字样式'], ['circle / round', 'boolean', '圆形或胶囊形按钮'],
    ['icon', 'string', '前置图标名'], ['loading', 'boolean', '显示加载指示并锁定点击'], ['block', 'boolean', '占满容器宽度']],
  color: [['--k-primary / --k-soft', 'CSS 颜色', '主色与浅色背景'], ['--k-ink / --k-text / --k-muted', 'CSS 颜色', '标题、正文和辅助文本']],
  border: [['--k-line', 'CSS 颜色', '分隔线和边框'], ['--k-radius', 'CSS 长度', '默认 6px'], ['--k-shadow', 'CSS 阴影', '卡片阴影']],
  container: [gap, ['vertical', 'boolean', '纵向布局'], ['width / height', 'CSS 长度', '容器或分区尺寸'], ['align / justify', 'CSS 对齐值', '交叉轴和主轴对齐']],
  layout: [gap, ['align', 'CSS 对齐值', 'KRow 交叉轴对齐'], ['span / mobile', '1–24', '基础跨列数与 ≤640px 的兼容配置'],
    ['xs / sm / md', '1–24', '起始宽度 0 / 576 / 768px'], ['lg / xl / xxl', '1–24', '起始宽度 992 / 1200 / 1600px，未指定时沿用上一档']],
  link: [size, tone, disabled, ['href', 'string', '目标地址'],
    ['icon', 'string', '前置图标'],
    ['underline', 'always / hover / never', '默认悬浮时显示下划线']],
  text: [size, tone, ['bold / italic', 'boolean', '加粗或斜体'], ['truncate', 'boolean', '超出宽度时显示省略号']],
  icon: [['name', 'string', '内置名称见 iconNames，特色系列见 kasumiIconNames；支持已注册的 app:logo，未知时显示网格'],
    ['source', '{ paths, viewBox?, mode? } / { src } / { component }', '非空时优先于 name；路径默认 0 0 24 24、stroke，可选 fill。图片保留原色，组件需可信'],
    ['createIconRegistry(initial?)', 'Vue 插件', 'app.use 安装；register 返回自身，unregister / has 返回布尔值，names() 返回外部名称快照'],
    ['color', 'CSS 颜色', '默认继承文字颜色，显式指定时优先于渐变'],
    ['gradient', 'boolean', '仅 sakura 支持主题渐变，默认关闭'],
    ['size / strokeWidth', 'number', '默认尺寸 18，线宽 1.8；实心樱花不受线宽影响'],
    ['animation / duration', 'spin / pulse / float，毫秒', '图标动效及周期']],
  divider: [tone, size, ['position', 'left / center / right', '标题位置'], ['dashed / vertical', 'boolean', '虚线或竖向分隔符']],
  watermark: [
    ['content', 'string / string[]', '单行或多行文字，默认 Kasumi UI'],
    ['image', 'string', '图片地址，加载成功后优先于文字；跨域需允许 CORS'],
    ['width / height', 'number', '单枚尺寸（px），文字自动测量，图片默认 120 × 64'],
    ['rotate / zIndex', 'number', '旋转角度（默认 -22°）和层级（默认 9）'],
    ['gap / offset', '[number, number]', '水平、垂直间距默认 [100, 100]，偏移默认间距的一半'],
    ['font', 'object', 'color、fontSize、fontWeight、fontFamily、fontStyle、fontGap、textAlign、textBaseline'],
    ['默认插槽', 'slot', '水印覆盖的内容，可正常交互']
  ],
  space: [gap, ['vertical', 'boolean', '纵向排列'], ['align / justify', 'CSS 对齐值', '交叉轴和主轴对齐']],
  input: [size, disabled, ['clearable / showCount / showPassword', 'boolean', '清空、计数与密码显隐'],
    ['prefixIcon / suffixIcon', 'string', '前后图标名称，也可用 prefix / suffix 插槽'],
    ['maxlength', 'number', '最大长度，支持原生输入属性']],
  number: [size, disabled, ['min / max', 'number', '上下界，默认不限制'], ['step', 'number', '步长，默认 1'], ['precision', '0–20', '保留的最大小数位数，默认 10']],
  select: [options, size, disabled,
    ['v-model', 'string / number / boolean / array', '单选绑定值，多选绑定数组'],
    ['placeholder / emptyText', 'string', '占位提示与无匹配提示'], ['filterable', 'boolean', '按标签搜索'],
    ['clearable', 'boolean', '单选清为 null，多选清为空数组'], ['multiple', 'boolean', '启用多选标签'],
    ['multipleLimit', 'number', '最多选择项数，0 或省略为不限'], ['loading', 'boolean', '显示加载状态'],
    ['#option / #empty', 'slot', '自定义选项（item、checked）和空状态'], ['@change / @clear / @visible-change', 'event', '值改变、清空、开合通知']],
  radio: [['v-model / value', 'string / number / boolean', '匹配时选中，单项使用 value，组使用 options'], ...choice],
  checkbox: [['v-model', 'boolean / array', '单项绑定布尔值，数组按 value 判断选中'],
    ['indeterminate', 'boolean', '单项半选状态'],
    ['min / max', 'number', '数组选择数量上下限'], ...choice],
  switch: [size, tone, disabled, ['activeText / inactiveText', 'string', '开启和关闭时的文字'], ['loading', 'boolean', '加载时禁用']],
  slider: [tone, disabled, ['min / max', 'number', '默认范围 0–100'], ['step', 'number', '原生滑块步长']],
  table: [size, ['columns', '{ key, label, align?, width? }[]', '数组列定义或使用 KTableColumn'],
    ['rows', 'object[]', '行数据'],
    ['stripe / border', 'boolean', '斑马纹和列边框'],
    ['emptyText', 'string', '无数据时显示的文字'],
    ['v-model:selection / rowKey', 'array / string', '已选行及主键名'],
    ['sortable / type', 'boolean / selection', '列排序和选择列']],
  tag: [tone, size, ['effect', 'light / solid / plain', '浅底、实色或透明底'],
    ['round / closable', 'boolean', '胶囊圆角或关闭按钮'],
    ['@close', 'event', '由父级处理移除']],
  avatar: [size, tone, ['src / alt', 'string', '图片地址和替代文本'], ['square', 'boolean', '方形头像']],
  badge: [tone, ['count / max', 'number', '徽标数与上限，默认上限 99'], ['dot / hidden', 'boolean', '显示小圆点或隐藏徽标']],
  card: [['title', 'string', '卡片标题，提供 #header 时由插槽完全替代'],
    ['shadow', 'never / hover / always', '无阴影、悬停阴影或常驻阴影'],
    ['padding', 'number', '内容内边距，单位 px'],
    ['#header / #footer', 'slot', '自定义页眉与页脚']],
  progress: [tone, ['value', '0–100', '当前百分比'],
    ['type 扩展', 'diamond / petal / sparkle', '十段图案进度，支持部分填充'],
    ['height', 'number', '高度，单位 px'],
    ['indeterminate / striped', 'boolean', '进度未知或流动条纹'],
    ['type / width / showText', 'circle / number / boolean', '圆环、直径和百分比文字']],
  skeleton: [['loading', 'boolean', '默认显示骨架，关闭后显示插槽'], ['rows', 'number', '默认 3 行'], ['animated', 'boolean', '明暗渐变动画']],
  collapse: [disabled, ['title', 'string', '折叠面板标题'], ['name', 'string', '同名原生面板互斥展开'],
    ['open / v-model:open', 'boolean', '原生展开状态'], ['v-model', 'boolean / string / array', '独立项可用布尔值；组内用展开项名称'],
    ['accordion', 'boolean', '组内互斥展开']],
  tabs: [size, ['items', '{ label, value, icon?, disabled? }[]', '标签数组或声明 KTabPane'],
    ['keepAlive', 'boolean', '保留访问过的面板，默认关闭'], ['type', 'line / card / segment', '下划线、卡片或分段样式'],
    ['stretch / vertical', 'boolean', '等宽或纵向显示'], ['#label', 'slot', '自定义标签，接收 item'],
    ['@change', 'event', '切换后传出新值'], ['closable / addable', 'boolean', '关闭和新增，监听 tab-remove、tab-add 更新列表']],
  pagination: [size, disabled, ['pages', 'number', '总页数'], ['simple', 'boolean', '仅显示当前页和总数'], ['hideOnSinglePage', 'boolean', '单页时隐藏']],
  breadcrumb: [['separator', 'string', '路径分隔符，默认 /']],
  alert: [tone, ['title / icon', 'string', '标题与图标'], ['solid / closable', 'boolean', '实色背景或允许关闭']],
  dialog: [['title / width', 'string', '标题与 CSS 宽度'],
    ['confirmText / cancelText', 'string', '确认与取消文案'],
    ['showClose / closeOnEscape', 'boolean', '关闭图标与 Esc 关闭，默认均开启'],
    ['draggable / fullscreen / closeOnClickModal', 'boolean', '拖动、全屏和点击遮罩关闭'],
    ['beforeClose', 'function', '返回 false 阻止关闭，支持异步'],
    ['#footer', 'slot', '自定义底部操作，接收 close']],
  tooltip: [disabled, ['text', 'string', '提示文字'],
    ['placement', 'top / bottom', '显示方位'],
    ['light', 'boolean', '浅色气泡'],
    ['#content', 'slot', '自定义提示内容']]
}

/** 根据示例 ID 将参数说明转换为表格数据。 */
export function parameterRows(id) {
  return parameters[id].map(([name, values, detail]) => ({ name, values, detail }))
}
