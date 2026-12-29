# Kasumi UI

> 面向后台、博客和日常应用的 Vue 3 日系组件库。

## 简介

Kasumi UI 是 Vue 3.5 组件库，包含按钮、表单、表格等基础组件，以及可选的原生 SVG 图表。使用原生 CSS，不需要额外安装绘图库。默认采用「霞 · 标准」风格，可切换简约与幻想，独立搭配四种配色和明暗模式。

在源码仓库运行 `npm run demo` 后，打开[组件联览](http://127.0.0.1:5173/demo/preview.html?view=components)可直接切换三档风格、四种配色与明暗模式，操作表单、步骤条、浮层、上传区和穿梭框。单项示例和可复制源码见[组件总览](http://127.0.0.1:5173/)。

[企业后台](http://127.0.0.1:5173/demo/preview.html)采用通高侧栏、固定页头和独立滚动的内容区，窄屏可从左侧抽屉导航。后台编辑和[个人博客](http://127.0.0.1:5173/demo/preview.html?view=blog)共用浏览器本地文章；统计图使用示例数据。

`kasumi-refined` 的新增功能尚未发布。要在其他项目试用本分支，请用 `npm install D:/projects/kasumi-ui`（替换为本地仓库路径）代替下面的安装命令。

## 快速开始

### 1. 安装到已有 Vue 项目

在你的 Vue 3.5 项目根目录执行：

```bash
npm install @kasumi-san/kasumi-ui
```

### 2. 注册组件（`src/main.js`）

```js
import { createApp } from 'vue'
import App from './App.vue'
import Kasumi from '@kasumi-san/kasumi-ui'
import '@kasumi-san/kasumi-ui/style.css'

createApp(App).use(Kasumi).mount('#app')
```

如果项目已有 `app`，保留原来的路由和插件，只添加对应的 `import` 和 `app.use(Kasumi)`，放在原有 `app.mount(...)` 之前。

### 3. 在页面使用（`src/App.vue`）

```vue
<script setup>
import { ref } from 'vue'
const count = ref(0)
</script>

<template>
  <KCard title="我的第一个组件">
    <KButton tone="primary" @click="count++">已点击 {{ count }} 次</KButton>
  </KCard>
</template>
```

用你的项目启动命令运行（Vite 项目通常是 `npm run dev`）。看到卡片并能点击计数，就说明接入成功。

### 可选：选择设计风格

```js
import { setStyle, setTheme, setDarkMode } from '@kasumi-san/kasumi-ui'
setStyle('kasumi') // minimal 简约、kasumi 标准、anime 幻想
setTheme('blue')
setDarkMode(false)
```

原有模板自动采用标准风格。表单、日期和时间选择器、标签、步骤条、分页、提示等控件跟随风格与明暗模式，无需额外注册。局部容器、状态配色和动效用法见[日系风格指南](doc/refined.md)。

### 按钮配色搭配

`KButton` 的 `variant` 只接受 `vivid`（鲜明，默认）和 `soft`（柔和）。鲜明款用渐变底突出主操作，柔和款适合辅助操作。两者可以混用或动态切换，独立于页面明暗模式。查看[交互示例](http://127.0.0.1:5173/component/button)与[参数说明](doc/components.md#按钮配色)。

```vue
<KButton tone="primary" variant="vivid">发布文章</KButton>
<KButton tone="success" variant="soft">保存草稿</KButton>
```

### 可选：加一张折线图

主插件不注册图表。下面是一个可独立保存为 `Visits.vue` 的完整组件，用它替换上面的 `App.vue` 也可以。图表从 **`/charts`** 导入，主样式和图表样式各引入一次即可。

```vue
<script setup>
import { KLineChart } from '@kasumi-san/kasumi-ui/charts'
import '@kasumi-san/kasumi-ui/style.css'
import '@kasumi-san/kasumi-ui/styles/charts.css'
</script>

<template>
  <KLineChart title="每日访问量" :categories="['周一', '周二', '周三']"
    :series="[{ name: '访问量', data: [120, 180, 150] }]" />
</template>
```

`categories` 是横轴标签，`series` 是一组或多组数据。例子中周二对应第二个数 `180`。查看[七种图表的入门示例、数据格式和下载用法](doc/charts.md)，或从[文档索引](doc/index.md)查找其他组件。

## 项目信息

| 项目 | 内容 |
|---|---|
| 项目类型 | Vue 3 组件库 |
| 项目定位 | 多主题通用前端 UI 框架 |
| 主要语言 / 版本 | JavaScript ES2022、原生 CSS |
| 构建 / 包管理工具 | 原生 ES 模块、npm；组件库免构建，演示站可静态打包 |
| 测试框架 | Node 内置测试、浏览器验证 |
| 测试目录约定 | tests/ |
| 代码注释语言 | 中文 |
| 提交信息规范 | 见全局 AGENTS.md 第 2.4 节 |
| 特殊约定 | K 前缀，仅依赖 Vue 3，不用 SCSS |

## 功能特性

- 晴空蓝、樱花粉、蜜柑橙、薄荷绿四套主题均可通过 `setDarkMode(true)` 开启深色模式，传 `false` 切回浅色。
- 所有支持 `tone` 的组件及消息、通知共用六种语义色，选项可单独覆盖组颜色。
- 统一动效时长、缓动曲线及系统偏好覆盖，折叠面板和手风琴支持双向展开、收起过渡。
- [走马灯](http://127.0.0.1:5173/component/carousel)可分别调整自动播放间隔和切换动画时长，支持滑动与淡入淡出预览。
- 逐字台词与统计数字独立更新，导航指示器、滚动条与水印按帧合并更新。
- 演示站按路由加载示例，使用响应式 WebP 图片、条件缓存和文本压缩。
- 演示站首页显示 `v{项目版本号}-{Git 短提交号}`，便于核对预览版本。
- 关闭和清空操作采用统一的圆形悬停反馈，支持 CSS 变量调整尺寸。
- 85 个 Vue 组件，涵盖基础、图标、布局、表单、数据展示、导航、反馈和视觉小说，支持插件注册和按组导入。
- [标题组件](http://127.0.0.1:5173/component/heading)支持原生 h1–h6 层级、主题色竖线和单行省略。
- 视觉小说组件支持逐字台词、角色立绘定位与左右翻转、花朵继续提示、自定义内容与警告选项，可在全屏舞台组合对话和选项，并分别用 `opacity` 同步调整背景与边框的不透明度。
- 水印支持单行、多行文字和图片，可调整字体、角度、间距、偏移和层级。
- 六档响应式栅格，适配小屏手机、横屏、平板、笔记本和宽屏桌面。
- 滚动条支持独立设置星芒和斜纹（`striped` 默认关闭）、横纵双轴、拖动定位、主题联动和动态内容自适应。
- 支持带提交一致性检查和可选防抖的异步表单校验、表格排序与选择、动态标签页、可拖动弹窗和环形进度条。
- 内置抽屉、气泡、命令式消息与通知、消息框、全屏加载和 `v-loading` 指令。
- 选择器、气泡与文字提示使用原生 Popover 顶层定位，适配表格、带滤镜容器和模态弹窗。
- 提供日期、时间、颜色选择、评分、树、穿梭框与支持整区点击、拖放和自定义传输的上传队列。
- 导航菜单支持独立折叠的分类、纵向多级展开和横向级联菜单，居中短横线标记当前横向入口。
- [图标库](http://127.0.0.1:5173/component/icon)将 111 个图标分为 Kasumi 专属图标（20 个）和普通图标（91 个）两个独立展示区，支持跨组搜索、预览和点击复制。使用 `<k-icon name="sakura" gradient />` 显示渐变樱花，图片地址可直接导入 `sakuraUrl`。
- `KIcon` 可通过 `source` 使用路径、图片或 Vue 组件。通过 `app.use(createIconRegistry({ 'app:logo': { src: '/logo.svg' } }))` 注册后，按钮、链接和菜单可直接使用 `icon="app:logo"`。详见[外部图标](doc/components.md#外部图标)。
- 另有 7 个可选原生 SVG [图表](doc/charts.md)，合计 92 个组件。支持动画、交互式图例、触摸与键盘提示、SVG/PNG 导出。主入口不加载绘图模块。
- [组件总览](http://127.0.0.1:5173/)按分类导航至 72 个独立文档页，共 160 个示例，支持参数对比、子组件搜索、源码复制和主题预览。可直接打开[图表交互示例](http://127.0.0.1:5173/component/line-chart#line-chart-demo-2)体验数据更新和下载。

## 在源码仓库运行演示站

环境要求：Node.js 22+、npm、现代浏览器。演示站使用 WebP 插画和内联 SVG 海岸插景，演示素材不随 npm 组件包发布。

```bash
npm install
npm run demo
npm test
```

运行 `npm run demo` 启动 [组件展示页](http://127.0.0.1:5173/)，测试可在另一终端执行。运行 `npm run build` 重新生成 `dist/`，将目录内容部署至静态站点根路径，开启目录首页 `index.html` 即可。详见 [静态部署](doc/demo.md#静态部署)。

`npm test` 验证示例编译、绑定与服务端渲染。打开[浏览器回归页](http://127.0.0.1:5173/tests/browser.html)运行不依赖演示页全局样式的 DOM 交互验证。发布新版本运行 `python3 scripts/publish.py`，详见 [版本发布脚本](doc/publish.md)。

## 项目结构

src/ 组件库，demo/ 展示页，tests/ 测试，doc/ 设计与用法，.summary/ 和 .temp/ 为本地忽略目录。

## 文档

- 开发规范：用户配置目录下的 AGENTS.md
- [文档索引](doc/index.md) · [基础组件](doc/components.md) · [图表使用指南](doc/charts.md) · [图表接入速查（含 AI 提示词）](doc/charts.md#图表接入速查)。npm 安装包只包含库文件、包信息、许可证和本说明，完整文档见[源码仓库](https://github.com/kasumi-san/kasumi-ui/tree/master/doc)。

## 许可证

[MIT](LICENSE) © 761sama
