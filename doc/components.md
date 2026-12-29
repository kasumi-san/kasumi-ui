# 组件契约

第一次使用请先看 [安装和最小页面](../README.md#快速开始)。下方是主库的全局接入方式。**图表需要单独接入**，见 [图表使用指南](charts.md)。

```js
import { createApp } from 'vue'
import App from './App.vue'
import Kasumi, { setTheme, setDarkMode } from '@kasumi-san/kasumi-ui'
import '@kasumi-san/kasumi-ui/style.css'
setTheme('pink')
setDarkMode(true)
createApp(App).use(Kasumi).mount('#app')
```

也可以从 `@kasumi-san/kasumi-ui/basic` 等模块导入命名组件，使用 Vue 渲染函数以兼容无编译器的运行时。基础、表单、数据、导航与反馈共享图标、动效、浮层和声明式插槽工具。表格和树复用复选框，图片预览和抽屉复用对话框。演示页不在发布清单中。建议统一引入 `@kasumi-san/kasumi-ui/style.css`，以包含跨组复用的样式、动效与资源。

## 明暗模式

`setDarkMode(enabled, target = document.documentElement)` 返回布尔状态，开启写入 `data-k-mode="dark"`，关闭写入 `light`。默认浅色。可绑定 `<k-switch v-model="dark" @update:model-value="setDarkMode">深色模式</k-switch>`，偏好持久化由应用负责。服务端可直接输出属性。局部容器可独立指定模式，移除属性恢复继承；挂到 body 的消息跟随根级配置。主题色由 `setTheme` 独立设置。应用页面可将背景和文字分别绑定到 `var(--k-bg)` 和 `var(--k-text)`。

## 语义色

包支持 `@kasumi-san/kasumi-ui/forms` 等无扩展名模块、`@kasumi-san/kasumi-ui/package.json` 和 `@kasumi-san/kasumi-ui/styles/basic.css` 等样式文件。样式分片可能依赖主题、动效或其他模块，完整接入优先使用 `@kasumi-san/kasumi-ui/style.css`。

所有接受 `tone` 的入口均支持 `primary`（主题色）、`success`（成功）、`warning`（警告）、`danger`（危险）、`info`（信息）、`dark`（墨色）。从 `@kasumi-san/kasumi-ui` 导入只读数组 `toneNames` 可枚举这六项。省略时各组件保留自身默认外观。`dark` 使用 `--k-ink`，实色底上的文字与选中标记采用 `--k-surface`，适配反色主题。

适用入口：KButton、KLink、KHeading、KText、KTag、KAvatar、KDivider、KFrame、KScrollbar、KRadio、KRadioButton、KRadioGroup、KCheckbox、KCheckboxGroup、KSwitch、KSlider、KProgress、KBadge、KEmpty、KResult、KTimelineItem、KAlert、KNovelChoices，以及 KMessage 和 KNotification。单选组、复选组和剧情选项均优先采用单项 `tone`，未指定的项继承组级 `tone`。

## 按钮深浅配色

`KButton` 支持字符串参数 `variant`。`dark` 为深色实底，`light` 为同色系浅底配有色文字。省略或未知值按 `dark` 处理。未指定 `tone` 时保留中性配色。`tone="dark"` 表示墨色，和 `variant="dark"` 的含义不同；例如 `tone="dark" variant="light"` 显示浅底墨色按钮。

```vue
<script setup>
import { ref } from 'vue'
const secondary = ref('light')
</script>
<template>
  <KSegmented v-model="secondary" aria-label="辅助操作配色"
    :options="[{ label: '深色', value: 'dark' }, { label: '浅色', value: 'light' }]" />
  <KSpace>
    <KButton tone="primary" variant="dark" icon="plus">新建文章</KButton>
    <KButton>取消</KButton>
    <KButton tone="success" :variant="secondary">通过</KButton>
    <KButton tone="danger" :variant="secondary">删除</KButton>
  </KSpace>
</template>
```

`variant` 只影响当前按钮，切换不更换原生节点。页面 `setDarkMode` 只调整适配色，不改变按钮所选深浅。`text` 和 `plain` 优先使用原有文字和朴素外观。`round`、`circle`、`block`、图标、加载与禁用行为保持不变。

## 标题

从 `@kasumi-san/kasumi-ui/basic` 导入 `KHeading` 或使用全局插件。`level` 接受 1–6 的整数或对应数字字符串，生成原生 h1–h6，默认及非法值回退到 h2。按文档层级选择级别，需要改变字号时可单独设置 `font-size`。

```vue
<k-heading :level="1">项目设置</k-heading>
<k-heading>单行省略</k-heading>
<k-heading :level="3" tone="warning" truncate>需要确认的更改</k-heading>
<k-heading :marker="false">无竖线标题</k-heading>
```

默认插槽放标题内容。`marker` 传 true（默认）或 `line` 显示渐变竖线，false 关闭；也可用 `sparkle`、`diamond`、`sakura`。`tone` 仅控制标记，默认跟随主题。标记按字号缩放，与多行标题的首行对齐。`truncate` 默认关闭，开启后在宽度受限时单行省略。

## Kasumi 特色图标

从根入口或 `@kasumi-san/kasumi-ui/icons` 导入 `KIcon`、`iconNames`（全部名称）、`kasumiIconNames`（特色系列）及 `sakuraUrl`（原始渐变 SVG 数据地址）。两个名称数组只读。直接给 `KButton`、`KLink` 等组件的 `icon` 属性传入同一名称即可使用。

```vue
<k-icon name="sakura" />
<k-icon name="sakura" color="var(--k-primary)" />
<k-icon name="sakura" gradient :size="32" animation="spin" />
<k-button icon="save-game">存档</k-button>
```

| 场景 | 名称 |
|---|---|
| 装饰 | `sakura` 樱花、`flower` 圆瓣花、`sparkles` 星芒、`magic-wand` 魔法棒、`ribbon` 蝴蝶结、`crown` 皇冠、`cat-paw` 猫爪 |
| 游戏 | `gamepad` 手柄、`sword` 剑、`shield` 盾牌、`potion` 药水、`crystal` 水晶、`treasure` 宝箱、`achievement` 成就 |
| 视觉小说 | `save-game` 游戏存档、`dialogue` 剧情对话、`skip-forward` 跳过剧情、`auto-play` 自动播放、`backlog` 历史对话、`affection` 好感度 |

所有图标默认继承文字色。仅 `sakura` 支持 `gradient`，默认关闭，开启后使用主题渐变；显式传入 `color` 优先，显示指定单色。樱花采用实心花瓣，不受 `strokeWidth` 影响。其他特色图标采用 24 × 24 线性画布。图片用法为 `import { sakuraUrl } from '@kasumi-san/kasumi-ui'`，再绑定 `<img :src="sakuraUrl" alt="樱花" />`。该地址内嵌原始蓝色渐变，无需额外网络请求。

## 外部图标

根入口与 `/icons` 均导出 `createIconRegistry`。单个实例可直接绑定 `source`；多处复用时，在应用入口注册一次：

```js
import { createApp } from 'vue'
import Kasumi, { createIconRegistry } from '@kasumi-san/kasumi-ui'
import '@kasumi-san/kasumi-ui/style.css'
import App from './App.vue'
import Brand from './Brand.vue'

const icons = createIconRegistry({
  'app:badge': { paths: ['M12 2 22 12 12 22 2 12Z', 'M8 12h8'] },
  'app:logo': { src: '/images/logo.svg' },
  'app:brand': { component: Brand }
})
createApp(App).use(Kasumi).use(icons).mount('#app')
```

```vue
<k-icon name="settings" :size="24" />
<k-icon name="app:badge" color="var(--k-primary)" />
<k-button icon="app:brand">品牌中心</k-button>
<k-icon :source="{ paths: ['M0 8 8 0 16 8Z'], viewBox: '0 0 16 8', mode: 'fill' }" />
<k-icon :source="{ src: '/images/logo.svg' }" />
```

非 `null`、非 `undefined` 的 `source` 优先于 `name`，只接受下列一种定义，不传额外字段。未指定来源时按名称查找。非法直接输入、未知名称或图片加载失败均显示同尺寸 `grid`，更换图片地址可重试。

- `paths: string[]`：非空 SVG `d` 数组，按顺序绘制，不能传 SVG 标记。可选 `viewBox` 默认 `0 0 24 24`，四个有限数，后两项须为正，等比居中。`mode` 默认 `stroke`，`fill` 使用当前色填充并关闭描边。
- `src: string`：相对路径、导入后的 URL、HTTP(S)、blob 或图片 data URL（SVG、PNG、WebP、GIF、JPEG、AVIF，包括 `sakuraUrl`）。使用 `img` 等比显示，保留原色，`color`、线宽和主题滤镜不改写图片。拒绝脚本协议与 HTML 数据地址。
- `component`：可信的 Vue 组件对象或函数，推荐单根 SVG、使用 `currentColor`。外框控制尺寸、动效和对齐，向组件传尺寸样式和已声明的 `size`、`color`、`strokeWidth` 属性，具体效果由组件决定。按需使用第三方组件时由消费项目自行安装，例如安装 `@element-plus/icons-vue` 后在 `<script setup>` 中写 `import { Camera } from '@element-plus/icons-vue'`，模板用 `<k-icon :source="{ component: Camera }" />`。

外部名格式为 `命名空间:图标名`，两段均以小写英文字母开头，只含小写字母、数字、短横线。裸名保留给内置图标。`createIconRegistry(initial?)` 接受名称到来源的字典，返回 Vue 插件：

| 方法 | 行为与返回值 |
|---|---|
| `register(name, source)` | 新增或替换，返回插件自身。初始化和注册遇到非法名称或定义抛 `TypeError`，不覆盖原值 |
| `unregister(name)` | 返回是否成功删除，使用方回退到网格 |
| `has(name)` / `names()` | 返回是否存在 / 按插入顺序生成名称快照，只含当前表的外部图标 |
| `provide()` | 在 `setup()` 内调用，仅为后代提供该表，遮蔽上层表，无返回值 |

注册表通过 Vue 注入，浅响应式 Map 避免代理组件。增删或替换会在下一次 Vue 更新时同步到 `KIcon` 和 `KButton`、`KLink`、`KMenuItem` 等入口。按需导入 `KIcon` 时可只安装注册表。每个应用和每次 SSR 请求分别创建插件，在 `createSSRApp` 渲染前和客户端水合前安装相同定义。所有来源默认 `aria-hidden`，仅图标控件请在控件上设置可读名称。

## 视觉小说组件

`KNovelDialog` 和 `KNovelChoices` 均接受数字 `opacity`，例如 `:opacity="0.65"`。默认 0.93，有限数值限于 0（背景与边框全透明）至 1（实色），非有限值回退默认值。底色、外框、内框和阴影在同一装饰层同步淡出，背景模糊随之减弱。文字、立绘和操作提示保持清晰。调整时不会重新播放台词。

使用全局插件或从 `@kasumi-san/kasumi-ui/novel` 导入 `KNovelDialog`、`KNovelChoices`、`KNovelStage`。组件只管理当前一句的播放和选项输入，剧情进度由调用方维护，方便复用同一选项进入不同分支。

```vue
<script setup>
import { ref } from 'vue'
const route = ref('')
const options = [{ label: '去车站', value: 'station' }, { label: '去海边', value: 'sea' }]
</script>
<template>
  <k-novel-choices v-if="!route" :options="options" @select="route = $event" />
  <k-novel-dialog v-else speaker="小霞" :interval="60"
    :text="route === 'sea' ? '去听浪声吧！' : '末班车快到了。'" @next="route = ''" />
</template>
```

- `speaker` 省略时为旁白。`text` 为纯文本，默认空串，保留换行。`interval` 为每字毫秒数，默认 45。使用 `Intl.Segmenter` 按字素切分，避免拆开组合表情。上述参数变化会重新播放；连续相同台词可用不同的 `key` 重播。
- 点击或聚焦后按回车、空格可补全。自然结束、补全、空串或间隔非正时触发无参 `finish`，右下角显示随主题旋转的 `sakura` 图标，再次操作触发无参 `next`。减少动画时直接显示整句，花朵静止。卸载时清理定时器。
- 对话框默认插槽位于台词下方，接收 `{ done }` 表示台词是否已显示完。可放图片、强调文本、链接、输入框或按钮；插槽操作独立于台词推进。只用插槽时可省略 `text`。`waitForChoice` 允许补全台词，但完成后不显示花朵、不触发 `next`，用于等待选择。
- `options` 必传数组，每项为 `{ label: string, value: string | number, disabled?: boolean, tone?: string }`，值须唯一。组件和单项均支持[六种语义色](#语义色)，默认 `primary`。点击可用按钮触发 `select(value)`；禁用项不可选。空数组不渲染按钮。

### 角色立绘

`flipPortrait` 默认为 `false`，设置 `flip-portrait` 可水平镜像立绘，保留当前对齐位置和台词进度。

`KNovelDialog` 的 `portrait` 接收图片 URL，省略时不占空间。`showPortrait` 默认为 `true`，可临时隐藏图片。`portraitPosition` 取 `left`（默认）、`center` 或 `right`。`portraitWidth` 为像素数或 CSS 长度，默认页内 300px、全屏 `min(480px, 55dvh)`。图片保持比例，宽度不超过对话框，全屏高度上限为 `50dvh`。立绘位于面板上方，姓名牌覆盖底边，切换立绘不会重播台词。

```vue
<k-novel-dialog speaker="小霞" text="一起去车站吧！"
  portrait="/images/character.png" :show-portrait="true" portrait-position="left" :portrait-width="320" />
```

建议传入透明背景半身图。裁切范围由素材决定，组件只做等比缩放，避免不同角色的脸部被固定裁剪规则截断。

### 全屏组合与删除确认

`KNovelStage` 用布尔 `v-model` 控制原生模态框，覆盖当前网页并隔离背景交互。`label` 为无障碍名称，默认「视觉小说」。打开和关闭后分别触发无参 `open`、`close`。Esc 或右上角按钮请求关闭，不触发 `select`。关闭时卸载内容，下次打开重新播放。默认插槽可只放对话框或选项，也可依次放选项、对话框，前者居中，后者靠下。内容过高时舞台内部滚动。

```vue
<script setup>
import { ref } from 'vue'
const emit = defineEmits(['delete'])
const open = ref(false)
const actions = [{ label: '是', value: 'delete', tone: 'danger' }, { label: '点错了', value: 'cancel' }]
/** 根据分支值请求删除或取消，无返回值。 */
function choose(value) {
  open.value = false
  if (value === 'delete') emit('delete')
}
</script>
<template>
  <k-button @click="open = true">删除存档</k-button>
  <k-novel-stage v-model="open" label="你真的要删除吗？">
    <k-novel-choices :options="actions" @select="choose" />
    <k-novel-dialog speaker="删除确认" text="你真的要删除吗？" :interval="0" wait-for-choice>
      <strong>存档 01 · 老车站的约定</strong>
    </k-novel-dialog>
  </k-novel-stage>
</template>
```

## 主题与基础

`setTheme(name, target = document.documentElement)` 设置 `data-k-theme` 并返回生效的主题名。`themeNames` 导出四个可选值：`blue`（晴空蓝，默认及未知值回退）、`pink`（樱花粉）、`orange`（蜜柑橙）、`green`（薄荷绿）。也可在容器直接设置该属性。用 `--k-primary`、`--k-button-solid`、`--k-button-gradient`、`--k-soft`、`--k-line`、`--k-radius`、`--k-shadow` 定制主题前景、主按钮纯色和渐变、浅色、边线、圆角和阴影。其余语义色跨主题保持一致，便于识别状态。设计风格由独立的 [setStyle](refined.md) 控制。

- basic：KButton、KLink、KText、KTag、KAvatar 接受 tone（primary/success/warning/danger/info/dark）和 size（small/large，省略为常规）。按钮接受 plain、disabled、loading，后两项阻止点击；默认 type=button。链接传 href。KCard 同时传入 `title` 和 `#header` 时，插槽完全替代标题；如需标题和操作按钮，请一起写入插槽。KDivider 可传分隔文字。内容均为默认插槽。
- layout：KSpace 自动换行；KContainer 与 KSpace 可传 vertical。用 KHeader、KAside、KMain、KFooter 分区。KRow 的 gap 为像素数，默认 12；KCol 的 span 为 1–24，默认 24，支持[六档断点和 mobile 兼容配置](responsive.md)。按行使各列之和不超过 24。

### 水印

从 `@kasumi-san/kasumi-ui/basic` 导入 `KWatermark` 或使用全局插件。默认插槽决定容器尺寸，空容器需指定高度。

```vue
<k-watermark :content="['研发部', '仅供内部预览']" :gap="[72, 48]" :font="{ fontSize: 18, fontGap: 6 }">
  <article style="min-height: 300px">项目资料</article>
</k-watermark>
<k-watermark image="/logo.png" :width="120" :height="40" style="height: 240px" />
```

- `content` 默认 `Kasumi UI`，支持字符串、换行符和字符串数组。`image` 加载中留空，成功后绘制图片，失败回退为文字，跨域图片需允许匿名 CORS。仅需图片时设 `content=""`。建议使用显示尺寸两倍的透明图片。
- `width`、`height` 为单枚水印旋转前的尺寸（px），图片默认 120 × 64，文字默认自动测量，空间不足时压缩。`rotate` 默认 -22°。`z-index` 默认 9，负数放在内容后方，可能被不透明内容遮挡。
- `gap` 为旋转后相邻外框的水平、垂直间距，默认 `[100, 100]`（px）。`offset` 控制平铺起点相对容器左上角的偏移，未指定的轴取对应间距的一半。
- `font` 支持 `color`（`rgba(0,0,0,.15)`）、`fontSize`（16，数字或 px 字符串）、`fontFamily`（`sans-serif`）、`fontWeight` 和 `fontStyle`（`normal`）、`fontGap`（行间距 3px）、`textAlign`（`center`）、`textBaseline`（`hanging`）。暗色背景可用半透明白色。

挂载后用 Canvas 按设备像素比绘制单枚纹理，通过容器 `::after` 重复铺满，不随内容高度增加画布开销。水印不拦截指针，服务端只输出容器与插槽。接入时须引入框架样式并允许 `data:` 图片。

同一水印实例复用画布，纹理变化在下一帧重绘；偏移和层级独立更新。表格、树和选择器使用完整列表，大数据场景建议由应用分页或按需请求。动效偏好在根元素属性或系统偏好变化后刷新，指示器尺寸变化在绘制前合并测量。

## 表单与交互

`KTabs` 默认切换时重建面板。`keep-alive` 按唯一的标签值保留已访问面板，隐藏时仍挂载，移除标签即释放。自定义默认插槽应根据传入的 `{value}` 渲染各自的内容。`KCollapse` 独立带标题模式可用布尔 `v-model` 控制，或以 `name` 匹配字符串/数组模型；不传 `v-model` 时保留原生 `open` 和同名互斥，支持 `v-model:open` 跟踪原生切换。

气泡、下拉、选择器及文字提示共享 `viewport.js` 的顶层定位。支持原生 Popover API 的浏览器使用 manual 模式，避免祖先滤镜改变坐标系、表格溢出裁剪和模态框外部不可交互；旧浏览器退回普通 fixed，需避开裁剪和变换祖先。滚动与尺寸变化按帧合并。

`KDialog` 保持受控。内部原生 `method="dialog"` 提交按确认动作通过 `beforeClose`，直接调用原生 `close()` 则以取消动作回写（此时浏览器已关闭，无法再拦截）。页脚插槽接收 `{ close, confirm, pending }`。`KMessageBox` 同样走关闭守卫，支持 `footer` 函数、`onClose(action)`、`inputValue` 和 `inputPlaceholder`；Promise 在动作确定时结算，离场完成后销毁宿主。

以下双向绑定均为 `modelValue` 与 `update:modelValue`。布尔属性使用 `:属性="false"` 显式关闭。

- forms：输入、数字、下拉选择、单选、复选、开关与滑块，详见[表单组件与键盘交互](forms.md)。
- data：KTable 的 columns 为 `{key,label}[]`，rows 为对象数组，以 id 或索引为键，列名插槽接收 `{row,index}`，空数据使用 empty 插槽。KProgress 接受 value（限制为 0–100）、tone。KBadge 的 count 大于 99 显示 99+，非正数隐藏。KCollapse 接受 title 和原生 open。
- navigation：KTabs 的 items 格式同 options，绑定当前 value，默认插槽接收 `{value}`。KPagination 接受总页数 pages，绑定从 1 开始的页码，长列表保留首尾和最多五个内部页。KBreadcrumb 使用直接子元素作为路径段。
- feedback：KAlert 接受 tone 和 closable，关闭后隐藏并触发 close。KTooltip 的 text 在悬停或聚焦时出现。KDialog 用布尔值双向绑定，title 作为标题，默认确定按钮触发 confirm 后请求关闭，Esc 或取消请求关闭；footer 插槽接收 `{close}`。采用原生 dialog 管理键盘焦点和遮罩。
- icons：KIcon 以 name 选择内置图形，size 为像素数（默认 18），线性图标继承文字颜色。`iconNames` 列出可用名称；未知名称显示网格。图标为装饰用途，仅图标按钮请提供 aria-label。

## 动画偏好

`styles/theme.css` 定义 `--k-duration-fast/normal/slow/progress`（120/180/260/400ms）和 `--k-ease-out/smooth/bounce`，`styles/motion.css` 统一消费。通过 `transition` 封装 Vue 进出场过渡，标签指示器根据选中节点几何信息定位。折叠面板使用独立网格内容区同步过渡高度、透明度和箭头方向，不依赖 `::details-content` 或 `height: auto` 插值。KIcon 可指定 `animation="spin|float|pulse"` 与 `duration` 毫秒。减少模式下非必要位移和弹性时长归零，图标循环暂停，颜色过渡缩短至 60ms。

默认按系统 `prefers-reduced-motion` 调整动画。在文档根元素设置 `data-k-motion="full"` 可强制使用完整动画，`data-k-motion="reduce"` 可强制减少动画，移除该属性恢复跟随系统。减少动画时圆环、花朵每圈分别从 0.7 秒、2 秒变为 1.6 秒、3.6 秒，关闭骨架屏渐变、按钮位移与选择控件的变形过渡。

## 加载组件

传入 `fullscreen` 将遮罩传送至 body。插件注册 `v-loading="busy"`，也可从根入口导入 vLoading 局部使用，支持布尔值或 `{loading, mode, text, size}` 及 `.fullscreen` 修饰符。指令用于能容纳子元素的区域，覆盖指针操作；需要同时禁止键盘交互时使用组件默认插槽。

### 消息与浮层

- 从根入口导入 `KMessage`、`KNotification`，传入字符串或 `{title,message,tone,position,duration,countdown,showClose,onClose}`。六种语义色均有同名快捷方法，如 `KMessage.dark('已归档')`，`error` 是 `danger` 的别名。消息默认 top、3000ms；通知默认 top-right、4500ms，另有 top-left、bottom-left、bottom-right。0 表示常驻，悬停暂停，离开重新计时。`countdown: true` 显示底部倒计时线，常驻或减少动画时不显示。返回 `{close}`，各服务有 closeAll()。仅在浏览器中调用。
- `KMessageBox.alert/confirm/prompt(message,title?,options?)` 返回 Promise；确认返回 `'confirm'`，输入框返回 `{action,value}`，取消拒绝 `'cancel'`。输入可设 inputValue、inputPlaceholder。例：`KMessageBox.confirm('继续？').then(() => KMessage.success('已确认')).catch(() => {})`。
- KDrawer 双向绑定开关，沿用 Dialog 标题和守卫，direction 为 left/right/top/bottom，size 为 CSS 长度。KPopover 接受 reference 触发器和默认内容插槽 `{close}`、title、width、trigger（click/hover）、placement（默认下方，不足时上翻）。KPopconfirm 用默认插槽作触发器，title、confirmText、cancelText 配置文案，触发 confirm 或 cancel。Esc 或点击外部关闭。

### 加载模式

`KLoading` 可从 `@kasumi-san/kasumi-ui/feedback` 导入，也随插件全局注册。默认 `mode="spinner"`，设置 `mode="flower"` 时内置花朵围绕自身中心旋转，跟随当前主题换色。开启系统减少动态效果偏好时降低旋转速度。

```vue
<k-loading />
<k-loading mode="flower" :size="40" text="正在加载…" style="height: 160px" />
<k-loading mode="flower" :loading="busy">
  <k-card title="日记">{{ note }}</k-card>
</k-loading>
```

`loading` 默认 true，`size` 为图标边长（默认 32px），`text` 可省略。独立使用时在指定高度或有明确高度的父容器里居中。传入默认插槽时按内容大小覆盖遮罩，加载期间用 `inert` 阻止交互，关闭后保留内容和输入状态。`mode="flower"` 使用内置 `sakura` 图标。

## 变体和可选参数

关闭和清空控件使用同一居中 SVG 与圆形悬停背景。通过 `--k-close-size` 同步设置宽高，默认 18px，小标签 16px，通知 22px，弹窗和提示 24px。

### 数据与交互扩展

- KTable 的 rows（或 data）可配合 columns 或 `<k-table-column prop="name" label="姓名" sortable/>`，列支持 header、default({row,index})。点击标题依次升降序、还原，sort-change 返回 `{key,order}`（1/-1/0）。selection 列绑定 `v-model:selection` 行数组，rowKey 默认 id，缺失时按对象身份判断。全选只影响当前数据，selection-change、row-click 分别通知选择和行点击。
- KTabs 可用 `<k-tab-pane name="a" label="首页">内容</k-tab-pane>` 代替 items。addable 和 closable 开启 tab-add、tab-remove(value)，由父级维护列表，关闭当前项自动选择邻近可用项。Delete 可关闭聚焦页。
- KDialog 的 fullscreen、draggable、closeOnClickModal 默认关闭。beforeClose(action) 接收 confirm 或 cancel，可返回 Promise；返回 false 拒绝关闭，异常触发 error。KProgress 的 type="circle"、width（px）、showText 控制圆环和百分比。线形进度条在窄容器内优先缩短轨道，百分比保持单行。确定进度的线形模式可用 striped 开启流动条纹，减少动画时暂停流动。

以下布尔属性除特别说明外默认关闭，长度字符串需要包含 CSS 单位。各示例右上角可查看参数表和完整模板。

- KButton 支持 `round`、`circle`、`text`、`block` 和 `icon`；KText 支持 `bold`、`italic`、`truncate`（需限定宽度）。KLink 支持 `disabled`、`icon` 和 `underline="always|hover|never"`，默认悬停下划线。KIcon 的 `color` 覆盖当前文字色，`strokeWidth` 默认 1.8。
- KTag 的 `effect` 支持 light、solid、plain，`round` 圆角，`closable` 触发 close，由父层移除。KAvatar 可设 `square`、`src`、`alt`。KDivider 支持 `vertical`、`dashed` 和 `position="left|center|right"`。KCard 可设 `shadow="never|hover|always"`、内容内边距 `padding`（px）及 footer 插槽。
- KSpace 和容器各分区支持 `width`、`height`、`gap`（px）、`align` 和 `justify`；对齐属性仅在 flex 容器生效。KRow 的 `align` 控制交叉轴对齐。
- KTable 支持 `stripe`、`border`、`size`、`emptyText`，列可定义 `align` 和 CSS `width`。KProgress 支持 `height`（px）、`indeterminate`。KBadge 通过 `max` 覆盖 99，另有 `dot`、`hidden`、`tone`。KCollapse 同 `name` 的面板互斥展开，可 `disabled` 或提供 title 插槽。KSkeleton 的 `loading` 默认 true，设为 false 显示默认插槽，`rows` 默认 3，`animated` 开启渐变。
- KTabs 的 `type` 为 line（默认）、card 或 segment；`size`、`stretch`、`vertical` 调整尺寸、拉伸和方向。选项可带 icon，label 插槽接收 `{item}`。方向键按排列方向切换并跳过禁用项，Home/End 到首尾，切换发出 change。悬停只改文字颜色，键盘聚焦时保留轮廓。KPagination 支持 `simple`、`disabled`、`size`、`hideOnSinglePage`。KBreadcrumb 的 `separator` 默认 `/`。
- KAlert 支持 `title`、`icon`、`solid`。KDialog 支持 CSS `width`、`confirmText`、`cancelText`，`showClose` 与 `closeOnEscape` 默认 true。KTooltip 可以 `light`、`disabled` 或 `placement="bottom"`，支持 content 插槽。
