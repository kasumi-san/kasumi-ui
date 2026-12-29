# 日系风格指南

在项目入口注册插件并引入 `@kasumi-san/kasumi-ui/style.css`。默认设计保留矩形轮廓和原有控件尺寸；配色、柔和阴影和标题装饰由样式表统一管理。数据表和输入框不放额外插画，避免挤占操作空间。

## 全局与局部

`setStyle(name, target = document.documentElement)` 在元素上设置 `data-k-style`，返回实际风格名。`styleNames` 是只读列表。缺省和未知名称使用 `kasumi`。脚本设置不负责持久化；服务端渲染直接输出属性，或显式传入具有 `dataset` 的目标。

| 值 | 表现 | 建议场景 |
|---|---|---|
| `minimal` | 鲜明按钮使用轻渐变，柔和按钮使用纯色，简化指示器和标题底纹 | 密集表单和报表 |
| `kasumi` | 小幅渐变、主题色投影、标题栏浅樱花、柔和焦点光晕 | 常规产品与阅读界面 |
| `anime` | 增强投影与纹样、局部斜纹、非对称圆角、分段进度 | 个性化区域 |

三档使用同一套组件。幻想档是本分支的局部视觉增强，不包含 `kasumi-anime-plus` 中的剧情存档、游戏组件或全屏粒子。精细的样式隔离依赖 CSS `@scope`，不支持时仍继承主题、阴影和装饰变量。挂到 body 的消息使用根级偏好。

```vue
<script setup>
import { ref } from 'vue'
import { KMessage } from '@kasumi-san/kasumi-ui'
const enabled = ref(true)
</script>
<template>
  <section data-k-style="kasumi" data-k-theme="blue" data-k-mode="light">
    <KCard>
      <template #header><KHeading marker="sakura">阅读偏好</KHeading></template>
      <KSpace>
        <KSwitch v-model="enabled" active-icon="moon" inactive-icon="sun">夜间阅读</KSwitch>
        <KButton tone="primary" sparkle @click="KMessage.success({ message: '当前页面已更新', countdown: true })">确认</KButton>
      </KSpace>
    </KCard>
    <div data-k-style="minimal"><KHeading :marker="false">访问明细</KHeading></div>
  </section>
</template>
```

`KHeading.marker` 可选布尔值或 `line`、`diamond`、`sparkle`、`sakura`。`KButton.sparkle` 默认关闭，圆形按钮不显示星光。`KSwitch.activeIcon` 和 `inactiveIcon` 按当前值选择图标，缺失的状态留白；开关无文字时请提供 `aria-label`。`KEmpty` 默认用樱花，`icon="card"` 可改回卡片图标。`KMessage` 与 `KNotification` 的 `countdown` 仅对正时长提示生效。动效沿用系统偏好与 `data-k-motion`，减少动画时倒计时照常关闭消息。

## 颜色与层次

四个主题都定义 `--k-day` 和 `--k-night`，按当前明暗合成 `--k-primary` 前景。`--k-air` 与 `--k-accent` 用于渐变末端和点缀。读取 `--k-primary` 可能得到 CSS `color-mix()` 表达式，不能假设它是十六进制字符串。

`--k-active-fill`、`--k-active-gradient` 和 `--k-active-ink` 分别定义选中项的底色、渐变和前景。当前步骤、页码、选中的日期和时间共用这组变量，避免在夜间将白字放在浅色主题前景上。`src/styles/theme.css` 为每种语义色配对实底、文字与淡彩底纹，标签、徽标、头像、选项和提示共用该规则。自定义颜色时请一起校验底色、渐变与文字对比度。

[按钮配色](components.md#按钮配色)默认取相同的配色，支持独立覆盖。`tone="primary"` 的鲜明款使用 `--k-button-gradient` 作为背景图、`--k-button-solid` 作为底色、`--k-button-ink` 作为文字与图标颜色。设 `--k-button-gradient: none` 可单独关闭主按钮渐变。柔和款取 `--k-button-solid` 为染色来源。

按钮使用 550 字重。鲜明款六种语义色均使用渐变；简约档只展示渐变中段，标准和幻想档展示完整过渡。柔和款在简约档使用纯色，在标准和幻想档使用同色系淡渐变。普通按钮与柔和按钮悬停时高亮细边框，键盘聚焦保留独立轮廓。加载和禁用状态不触发悬停高亮。

`--k-radius` 默认 8px，卡片额外增加 4px。`--k-depth` 调整主题阴影占比，`--k-tint` 调整浅色底纹，`--k-ornament` 控制标题花纹不透明度，`--k-sheen` 控制分页当前项高光。样式由 `src/styles/theme.css` 和 `refined.css` 提供，单独导入样式分片的项目建议使用完整主样式。图表仍需引入 `styles/charts.css`。

## 控件状态与风格

直接给容器设置 `data-k-style` 即可切换，组件的 `v-model`、事件与插槽用法不变。简约档以纯色选中标记、细边框为主，收起额外投影。标准档在选中项、浮层和步骤节点使用渐变与柔影。幻想档在表单和提示面板使用非对称圆角，单选和时间线使用菱形节点，上传区带网点。`--k-detail` 调整装饰强度，`--k-edge`、`--k-selection`、`--k-focus`、`--k-panel-shadow` 分别用于边线、活动行背景、输入聚焦和浮层阴影。

```vue
<section data-k-style="kasumi" data-k-mode="dark">
  <KSteps :active="1" :items="[{ title: '编辑' }, { title: '校对' }, { title: '发布' }]" />
  <KSpace>
    <KTag tone="success" effect="solid">已保存</KTag>
    <KTimePicker model-value="09:30" :step="5" />
  </KSpace>
  <KAlert icon="alert" tone="warning">请确认发布时间。</KAlert>
</section>
```

选择器将键盘活动项和已选项分开标记，选中项带对勾。表格仅由选择列触发行高亮，业务单元格中的开关和复选框不影响整行。骨架屏的扫光与选择控件的动效遵循[动画偏好](components.md#动画偏好)。

## 从后台到博客

启动 `npm run demo`，进入[内容工作台](http://127.0.0.1:5173/demo/preview.html)。侧栏切换工作台、访问分析、文章管理和草稿箱。统计区为固定日期样本，按 7 天或 14 天汇总，不采集真实访客信息。

后台用横向 `KContainer` 并排放置通高 `KAside` 与纵向 `KContainer`。右栏 `KHeader` 保留当前栏目、外观设置与用户信息，`KMain` 占满剩余空间并独立滚动。切换栏目时内容回到顶部。侧栏过长时自身滚动，底部可前往个人博客和组件总览。

点击页头左侧按钮可在完整菜单和图标栏之间切换。701–880px 使用紧凑的常驻侧栏；宽度不超过 700px 时菜单和外观设置移入左侧 `KDrawer`，从同一按钮打开，选择栏目、点击遮罩或按 Esc 关闭。回到桌面宽度后恢复本页原先的展开状态。

1. 新建文章，输入标题（最多 64 字符）与正文（最多 5000 字符），选择分类。空白内容不可提交。默认保存为草稿。
2. 从草稿箱编辑，打开「在个人博客中展示」并保存。进入[花见手帖](http://127.0.0.1:5173/demo/preview.html?view=blog)，按标题、正文、分类或归档月份筛选，点击卡片阅读全文。关闭展示开关再次保存可撤回。
3. 数据按站点来源保存在 `localStorage` 的 `kasumi-preview-articles-v1`，每次保存写入完整列表，编辑的文章移到首位。其他已打开的页面需刷新。仅用于本地演示，避免多标签页并发写入或存放敏感信息。要恢复样本，在浏览器站点存储中仅移除此键后刷新；这会清除该站点的演示文章修改。
