# 基础扩展、数据与导航

以下组件可全局注册或从对应组按名导入，示例使用全局注册。所有面板和指示条共用[动效偏好](components.md#动画偏好)。

## 基础组件（basic）

- KButtonGroup 内放 KButton，vertical 纵排，disabled 禁用整组。
- KFrame 的 variant 支持 solid、dashed、dotted、double、gradient、pixel、corner、glow、none。tone 支持主题语义色和 ink、muted。padding、radius 接受数字像素、CSS 长度或 none/sm/md/lg，radius 还支持 xl。background 可用 surface、muted、pale、transparent、gradient，shadow 添加硬阴影。装饰仅作用于外框，适合在布局中包裹任意插槽。
- KSegmented 用 `v-model` 和 options（原始值或 `{label,value,icon?,disabled?}`），支持 block、size、disabled，change 返回新值。方向键循环跳过禁用项。默认插槽可用 `{item}` 自定义选项。
- KBacktop 默认监听窗口，target 可指定挂载时已存在的 CSS 选择器或元素。visibilityHeight 默认 200，right/bottom 默认 24，单位 px。默认插槽可替换图标。减少动画时立即回顶。

## 滚动条（layout）

从 `@kasumi-san/kasumi-ui` 或 `@kasumi-san/kasumi-ui/layout` 导入 `KScrollbar`，也可由全局插件注册。示例见 `/component/scrollbar`。内容由默认插槽提供：

```vue
<k-scrollbar :height="240" always label="消息记录" @scroll="onScroll">
  <p v-for="message in messages" :key="message.id">{{ message.text }}</p>
</k-scrollbar>
```

- `height`、`maxHeight` 支持数字像素或 CSS 长度。横向内容可设置 `width:max-content`，超出视口时自动出现对应轴。无溢出时不显示轨道；`always` 默认 false，悬停、聚焦、滚动或拖动时可见。`label` 是滚动区无障碍名称。
- `striped` 默认关闭，使用 `<k-scrollbar striped>` 可为横、纵滑块添加斜纹。中央星芒由 `showStar` 独立控制，默认显示，设置 `:show-star="false"` 可隐藏。
- 滑块默认跟随主题，`tone` 可指定状态色。`size` 为轨道粗细（默认 10px，最小 6px），`minSize` 为滑块最小长度（默认 28px，短轨道最多占 90%）。可直接拖动或点击轨道定位。`horizontalWheel` 仅在纯横向溢出时将纵向滚轮转换为横移，抵达边界后允许页面继续滚动。
- `scroll` 事件返回 `{ scrollTop, scrollLeft }`。通过组件 ref 可调用 `scrollTo(left, top)`、`scrollTo({ top, left, behavior: 'smooth' })`、`setScrollTop(top)`、`setScrollLeft(left)`；减少动画模式下立即定位。`wrapRef` 为原生视口；视口与内容变化由 ResizeObserver 和 MutationObserver 触发重算，特殊布局可手动调用 `update()`。
- 浏览器原生视口负责触控、焦点、键盘和滚轮，自绘轨道只映射滚动比例。系统强制颜色模式使用原生滚动条。仅需为普通溢出容器换肤时加 `class="k-scroll-style"` 即可；原生皮肤默认无斜纹，在该容器上添加 `data-k-striped` 属性可启用，需浏览器支持 `::-webkit-scrollbar-thumb`。

## 数据展示（data）

- KEmpty、KResult 接受 title、description、tone、icon；icon 插槽替换图标，extra 或默认插槽为操作区。KStatistic 的 value 为数字，precision 默认 0，title、prefix、suffix 均支持同名插槽。animated 开启滚动计数，duration 默认 600ms，减少动画时立即更新。
- KTimeline 内放 KTimelineItem，reverse 倒序；节点接受 timestamp、tone、hollow。KDescriptions 设置 title、column（默认 3）、border、vertical，每个 KDescriptionsItem 支持 label 属性或插槽、span 跨列。窄屏自动单列。
- KCollapse 不指定标题时成为受控组：默认绑定已展开 name 数组，accordion 时绑定单个 name，空串表示关闭。KCollapseItem 接受唯一 name、title、disabled。带标题的旧单项模式仍可直接使用。
- KCarousel 以 KCarouselItem 声明页面，v-model 是从 0 起始的索引，可省略。height 为 CSS 长度，effect 为 slide 或 fade，loop 和 indicators 默认 true。开启 autoplay 后按 interval 毫秒切换（默认 4000，最小 500）；悬停、焦点在内、页面隐藏、减少动画时暂停自动播放。支持触摸滑动、change(next,previous) 和实例方法 prev、next、setActiveItem(index)。
- KImage 设置 src、alt、fit、lazy。可传 `srcset`、`sizes` 供浏览器选择列表图片，放大预览仍使用 src 或图集原图。传 preview 或非空 previewSrcList 允许点击或回车预览，首次打开才创建弹窗；左右键切图，Esc 关闭，可放大或还原。load/error 传原生事件，加载失败显示 error 插槽。
- `duration` 指每次切换动画的毫秒数，手动与自动切页共用。省略或非有限值沿用主题时长（slide 默认 400ms，fade 默认 260ms）；0 或负数立即切换。减少动画时强制即时切换。时长调整从下次切换生效，不重置播放周期。
- `interval` 从一次自动切换开始计到下一次开始，包含动画时间。建议大于 `duration`，否则动画可能被打断。修改间隔或手动切页会重置周期。KMenuItem 和 KSubMenu 应放在 KMenu 内，缺失父级时降级为内容或普通链接。

```vue
<k-carousel height="200px" effect="fade" autoplay :interval="3000" :duration="600">
  <k-carousel-item v-for="src in images" :key="src"><img :src="src" alt="风景" /></k-carousel-item>
</k-carousel>
```

## 导航（navigation）

- KBreadcrumbItem 在 KBreadcrumb 内以 href 或字符串 to 作为链接，省略时为文字。KSteps 用 `:active="step" @change="step = $event"`，从零计数，达到总项数即全部完成。支持 vertical 及 items 数组或 KStep 子节点，字段为 title、description、icon、disabled。
- KMenu 的 v-model 绑定唯一 index，也可用 defaultActive 设置非受控初值。mode="horizontal" 横排；defaultOpeneds 为展开索引数组，uniqueOpened 使展开的同级分支互斥。KMenuItem 和 KSubMenu 使用唯一 index，支持 icon、disabled。子菜单和 KMenuItemGroup 支持 title 属性或插槽。事件 select、open、close 传索引。
- KDropdown 默认插槽为触发器，dropdown 插槽放 KDropdownMenu。KDropdownItem 的 command 传给父级 command 事件，支持 icon、disabled、divided。trigger 可选 click/hover，placement 选 top/bottom，hideOnClick 默认 true。可 Tab 到菜单项并用方向键导航，Esc 关闭。

### 分类与多级菜单

分类 `KMenuItemGroup` 只组织内容，不占用索引。标题默认可以折叠，`defaultCollapsed` 初始收起，`v-model:collapsed` 控制收起状态，`:collapsible="false"` 固定展开。折叠后保留内部展开路径和当前选择。分类独立于 `uniqueOpened`；该模式只保留当前子菜单路径。`KSubMenu` 可递归嵌套，初始展开深层分支时 `defaultOpeneds` 应包含所有祖先。`KMenuItem` 可用 `description` 属性或同名插槽显示次要文字；提供 `href` 后渲染链接，否则使用按钮。

```vue
<k-menu default-active="button" :default-openeds="['fields', 'choice']">
  <k-menu-item-group title="基础组件">
    <k-menu-item index="button" icon="button" description="Button">按钮</k-menu-item>
    <k-menu-item index="color" icon="color" description="Color">色彩</k-menu-item>
  </k-menu-item-group>
  <k-menu-item-group title="表单组件">
    <k-sub-menu index="fields" title="表单控件" icon="input">
      <k-sub-menu index="choice" title="选择控件">
        <k-menu-item index="radio" icon="radio">单选框</k-menu-item>
        <k-menu-item index="checkbox" icon="checkbox">多选框</k-menu-item>
      </k-sub-menu>
    </k-sub-menu>
  </k-menu-item-group>
</k-menu>
```

选中底色与短色条按菜单根节点坐标同步滑动，完整模式下默认 260ms。给纵向菜单设置 `max-height` 和 `overflow-y:auto` 后，外部切换选中项时仅在超出可视范围时滚动菜单。减少动画时立即定位。示例见 `/component/menu`。

横向菜单点击顶层标题向下打开，后续层级优先向右弹出，右侧不足时向左，两侧均不足时在当前面板内展开。横向点击只保留当前路径，`defaultOpeneds` 请传一条祖先路径。按 Escape 收起当前层，选择叶子、点击外部或焦点移出菜单时关闭全部浮层。收起时用 `hidden` 保留子项，便于从 `aria-current` 定位选中的顶层入口；外部修改绑定值也会同步移动居中的 20 × 3px 短横线。浮层在菜单内定位，祖先容器应允许溢出。

```vue
<k-menu mode="horizontal" default-active="users">
  <k-menu-item index="home">概览</k-menu-item>
  <k-sub-menu index="system" title="系统管理">
    <k-sub-menu index="access" title="权限管理">
      <k-menu-item index="users">用户列表</k-menu-item>
      <k-menu-item index="roles">角色管理</k-menu-item>
    </k-sub-menu>
  </k-sub-menu>
</k-menu>
```

```vue
<k-dropdown @command="handleCommand">
  <k-button>操作</k-button>
  <template #dropdown>
    <k-dropdown-menu><k-dropdown-item command="edit">编辑</k-dropdown-item></k-dropdown-menu>
  </template>
</k-dropdown>
```
