# Kasumi 二次元风格与场景

按 README 引入主插件与 `style.css`，也可从 `@kasumi-san/kasumi-ui/scene`、`/game`、`/novel` 分组导入。需要测试本地源码时，在消费项目执行 `npm install D:/projects/kasumi-ui`（替换为实际仓库路径）。

## 设置风格

```js
import { setStyle, setIntensity, setTheme, setDarkMode } from '@kasumi-san/kasumi-ui'
setTheme('blue')
setStyle('campus')
setIntensity('high')
setDarkMode(false)
```

`setStyle(name, target)` 和 `setIntensity(level, target)` 写入目标元素的 `data-k-style` 与 `data-k-intensity`，省略目标时操作 `document.documentElement`，返回生效值。服务端直接输出属性。`styleNames`、`intensityNames` 可枚举取值。

|风格|主要特征|
|---|---|
|classic|默认与未知风格回退，保留传统样式|
|campus|斜边按钮、双斜线标题、分段进度、偏移投影|
|sakura|不对称圆角、粉色渐变、星形标记与双边框|
|comic|粗描边、硬投影、闪电与网点|
|terminal|切角、直角面板、三角标记与条纹|

`low`、`medium`（默认与未知值回退）、`high` 调整装饰透明度和阴影深度，保留风格的主体轮廓。配色、明暗、浓度分别控制，语义色沿用原有 `tone`。`--k-display-font` 可覆盖标题副标与状态数字字体，无外部字体请求。

风格使用 CSS `@scope` 限制在容器内部，嵌套 `data-k-style="classic"` 可隔离外层效果。需要现代浏览器支持 `@scope`、CSS 嵌套、`color-mix()`；不支持 `@scope` 的浏览器忽略对应增强规则。移到 body 的浮层跟随根配置。局部使用时请将属性放在组件外的容器上。

```vue
<section data-k-style="campus" data-k-intensity="high">
  <KCard>
    <template #header><KHeading index="01" subtitle="PROFILE" decoration="slash">学生档案</KHeading></template>
    <KProgress type="petal" :value="76" show-text />
    <KDivider><KDecoration type="sakura" /></KDivider>
    <KButton tone="primary" variant="comic">领取奖励</KButton>
  </KCard>
</section>
```

`KButton.variant` 接受五种风格或 `tech`（等价于 terminal），未指定时继承。圆形、圆角、文字及按钮组保留原轮廓。`KHeading` 支持 `index`、`subtitle` 和 `decoration="diamond|slash"`；关闭 marker 隐藏标记。`KProgress.type` 还可用 `petal`、`diamond`、`sparkle`，每个图形表示 10%，按百分比部分填充；未知进度仍使用原生进度条。

## 背景与动作

```vue
<KBackground pattern="campus" particles="petal" :intensity="0.7" animated>
  <KPageTransition type="diagonal"><div :key="chapter">{{ chapter }}</div></KPageTransition>
</KBackground>
```

- `KBackground` 跟随内容尺寸；`KBackdrop` 固定覆盖视口且层级为 -1，放在页面根层，避免被祖先不透明背景遮住。`pattern` 支持 campus、sakura、grid、summer、star、dream、geometry、comic、notebook、night。夜景请搭配浅色文字。独立 `intensity` 默认 0.6、限制在 0–1，最多 24 个装饰，位置使用固定序列以保持 SSR 一致。`particles="none"` 关闭粒子；其余可用 `KDecoration.type`：sparkle、diamond、slash、triangle、cross、petal、sakura。独立装饰 `size` 为像素，默认 18。
- `KClickEffect`、`KCursorEffect` 挂载即监听文档主指针，全页各放一次，`type` 为 sparkle 或 sakura，支持 `disabled`。卸载会清理监听和粒子。背景默认静态；`animated` 开启动画。系统减少动效或根 `data-k-motion="reduce"` 会暂停背景、禁用指针特效和转场运动。
- `KPageTransition` 包含单个有唯一 key 的元素，默认 diagonal 斜切，也支持 fade。使用 Vue Transition 的 out-in 顺序。

## 角色、纸艺和任务

- `KCharacter` 接收 `src`、`name`、`flip`。`KMascot` 省略 src 使用内置 SVG 霞，`expression` 可用 normal、happy、shy、surprised、sleepy、cry；提供 `src` 切换为自备立绘。传 `lines` 字符串数组和零起始 `v-model` 后点击循环台词。示例 WebP 在演示站，使用示例源码时要替换 `/demo/` 图片地址。
- `KAvatarFrame`、`KSpeechBubble`、`KSticker`、`KTape`、`KPolaroid`、`KTicket`、`KRibbon`、`KStamp` 用默认插槽包裹头像、文字或图片。头像框需指定宽度。`KInventory` 自动按宽度排列插槽中的 `KItemCard`。
- `KLevel`、`KRarity` 读取数值 `value`，稀有度显示 0–6 星。`KStatusBar`、`KAffinity` 接收 `label`、`value` 和 `max`（非正值回退 100），数值限制在 0 与上限之间。
- `KCharacterCard`、`KItemCard`、`KAchievement`、`KDailyCheckIn`、`KQuest`、`KReward` 共用 `title`、`src`、`done` 和内容插槽。签到、任务、奖励按钮发出无参 `claim`，`done` 或 `disabled` 时禁用。应用负责核验、发奖、防重复领取与持久化，体验室仅维护当前页面演示状态。
- `KCharacterSelect`、`KChapter`、`KSkillTree` 接收 `options: {label,value,src?,disabled?}[]`，使用 `v-model` 传入唯一字符串或数字，技能节点支持递归 `children`；解锁规则由调用方计算。

## 剧情播放器

```vue
<script setup>
import { ref } from 'vue'
const page = ref(0)
const lines = [
  { chapter: '序章', speaker: '霞', text: '信到了。' },
  { speaker: '樱', text: '是明年的邮戳！', effect: 'shake' }
]
</script>
<template>
  <KNovelStory v-model="page" :lines="lines" save-key="letter-v1" @end="page = 0" />
</template>
```

`KNovelStory` 使用 `KNovelDialog` 的逐字播放与 `interval`，零起始行号无效时不渲染。每行可选 `background` 图片、`cast: {name,src,flip?}[]`（按顺序排列，姓名匹配 speaker 的角色高亮，换图切换表情）、`effect`（shake 或 emphasis）。最后一句推进发出 `end`。历史展示起点到当前行的完整文本。

默认在组件内暂存一份行号，卸载丢失。提供 `saveKey` 后，在点击存档或读档时访问 localStorage 的 `kasumi:story:<saveKey>`。请为不同剧情版本分配不同键。没有有效行号或存储不可用时显示消息并保留当前进度。仅保存线性剧情行号，分支、背包和角色状态由应用维护。
