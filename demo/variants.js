import { ref } from 'vue'
import { KMessage, KMessageBox, KNotification } from '../src/services.js'
import { toneNames } from '../src/theme.js'
import { example } from './examples.js'

export const variants = {}

/** 为指定页面添加独立示例，初值按 JSON 隔离并同步生成可复制的 ref 声明，无返回值。 */
function add(page, label, template, initial) {
  const list = variants[page] ??= []
  const id = `${page}-demo-${list.length + 1}`
  const seed = JSON.stringify(initial)
  /** 每次挂载创建独立模型并提供模板使用的服务，无入参，返回示例绑定。 */
  function setup() {
    return { value: ref(seed === undefined ? undefined : JSON.parse(seed)), KMessage, KMessageBox, KNotification, toneNames }
  }
  const body = seed === undefined ? '' : `const value = ref(${seed})`
  list.push(example(id, label, '', template, setup, page, body))
}

add('button', '尺寸与形状', `
  <k-space vertical>
    <k-switch v-model="value">胶囊圆角</k-switch>
    <k-space>
      <k-button v-for="size in ['small','default','large']" :key="size" :size="size" :round="value" tone="primary">{{ size }}</k-button>
    </k-space>
  </k-space>`, true)
add('button', '加载与禁用', `
  <k-space>
    <k-switch v-model="value">提交中</k-switch>
    <k-button tone="success" :loading="value" @click="value = true">提交</k-button>
    <k-button :disabled="!value" @click="value = false">取消提交</k-button>
  </k-space>`, false)
add('color', '局部主题', `
  <k-space>
    <div v-for="name in ['blue','pink','orange','green']" :key="name" :data-k-theme="name">
      <k-tag tone="primary">{{ name }}</k-tag>
    </div>
  </k-space>`)
add('border', '调整圆角', `
  <k-space vertical>
    <k-slider v-model="value" :max="32" aria-label="边框圆角"/>
    <div :style="{ border: '2px solid var(--k-primary)', padding: '20px', borderRadius: value + 'px' }">圆角 {{ value }} px</div>
  </k-space>`, 14)
add('frame', '装饰与语义色', `
  <k-space vertical>
    <k-segmented v-model="value" :options="['corner','glow','pixel']"/>
    <k-space><k-frame v-for="tone in toneNames" :key="tone" :variant="value" :tone="tone">{{ tone }}</k-frame></k-space>
  </k-space>`, 'corner')
add('buttons', '纵向工具栏', `
  <k-space>
    <k-button-group vertical :disabled="value">
      <k-button icon="edit">编辑</k-button><k-button icon="star">收藏</k-button>
    </k-button-group>
    <k-switch v-model="value">禁用整组</k-switch>
  </k-space>`, false)
add('segmented', '紧凑视图切换', `
  <k-space>
    <k-segmented v-model="value" size="small" :options="[{label:'网格',value:1,icon:'grid'},{label:'列表',value:2,icon:'menu'}]"/>
    <k-icon :name="value === 1 ? 'grid' : 'menu'" :size="30"/>
  </k-space>`, 1)
add('backtop', '指定滚动容器', `
  <div id="chapter-list" style="height:160px;overflow:auto">
    <p v-for="n in 30" :key="n" style="padding:12px">第 {{ n }} 章</p>
  </div>
  <k-backtop target="#chapter-list" :visibility-height="60" :bottom="88">↑</k-backtop>`)
add('container', '调整侧栏宽度', `
  <k-space vertical>
    <k-slider v-model="value" :min="20" :max="60" aria-label="侧栏宽度"/>
    <k-container class="regions" :gap="12">
      <k-aside :width="value + '%'">{{ value }}%</k-aside><k-main>内容区</k-main>
    </k-container>
  </k-space>`, 30)
add('layout', '列间距', `
  <k-space vertical class="columns">
    <k-text>gap = {{ value }} px</k-text>
    <k-slider v-model="value" :max="32" aria-label="列间距"/>
    <k-row :gap="value">
      <k-col v-for="n in 3" :key="n" :span="8">8 / 24</k-col>
    </k-row>
  </k-space>`, 12)
add('layout', '混合分栏', `
  <k-space vertical class="columns">
    <k-text>左侧跨 {{ value }} 栏，右侧跨 {{ 24 - value }} 栏</k-text>
    <k-slider v-model="value" :min="4" :max="20" aria-label="左侧跨列数"/>
    <k-row><k-col :span="value">{{ value }}</k-col><k-col :span="24-value">{{ 24-value }}</k-col></k-row>
  </k-space>`, 8)
add('layout', '垂直对齐', `
  <k-space vertical class="columns">
    <k-segmented v-model="value" :options="['start','center','end']"/>
    <k-row :align="value">
      <k-col v-for="n in 3" :key="n" :span="8" :style="{height: 42 + n*22 + 'px'}">{{ n }}</k-col>
    </k-row>
  </k-space>`, 'center')
add('scrollbar', '调节轨道粗细', `
  <k-space vertical>
    <k-slider v-model="value" :min="6" :max="24" aria-label="轨道粗细"/>
    <k-scrollbar height="136px" :size="value" always tone="success">
      <div v-for="n in 12" :key="n" class="diary-row">记录 {{ n }} · {{ value }}px</div>
    </k-scrollbar>
  </k-space>`, 14)
add('link', '下划线策略', `
  <k-space><k-link v-for="mode in ['always','hover','never']" :key="mode" :underline="mode" href="/component/button">{{ mode }}</k-link></k-space>`)
add('text', '单行省略', `
  <k-space vertical>
    <k-switch v-model="value">截断长文本</k-switch>
    <k-text :truncate="value" style="width:min(100%, 210px)">海风穿过车站，吹动了窗台上那张来自十年前的明信片。</k-text>
  </k-space>`, true)
add('icon', '动效与周期', `
  <k-space vertical>
    <k-text>{{ value }} ms</k-text><k-slider v-model="value" :min="400" :max="3000" :step="100" aria-label="动画周期"/>
    <k-space><k-icon v-for="mode in ['pulse','float','spin']" :key="mode" name="star" :size="32" :animation="mode" :duration="value"/></k-space>
  </k-space>`, 1400)
add('divider', '标题位置与颜色', `
  <k-segmented v-model="value" :options="['left','center','right']"/>
  <k-divider dashed tone="success" :position="value">章节结束</k-divider>`, 'left')
add('watermark', '控制水印密度', `
  <k-slider v-model="value" :min="8" :max="120" aria-label="水印间距"/>
  <k-watermark content="Kasumi" :gap="[value,value]" :rotate="-35" style="height:180px"/>`, 40)
add('space', '切换排列方向', `
  <k-space vertical>
    <k-switch v-model="value">纵向排列</k-switch>
    <k-space :vertical="value" :gap="16"><k-button v-for="n in 3" :key="n">操作 {{ n }}</k-button></k-space>
  </k-space>`, false)

add('date', '限制日期范围', `
  <k-space>
    <k-date-picker v-model="value" min="2026-04-01" max="2026-04-15"/>
    <k-text>仅可选择 2026 年 4 月 1 日至 15 日</k-text>
  </k-space>`, '2026-04-08')
add('time', '每刻钟预约', `
  <k-space><k-time-picker v-model="value" :step="15"/><k-tag>预约时间 {{ value }}</k-tag></k-space>`, '09:30')
add('colorpicker', '自定义预设色', `
  <k-space>
    <k-color-picker v-model="value" :colors="['#186B65','#924A79','#56449A']"/>
    <strong :style="{color:value}">预览文本 · {{ value }}</strong>
  </k-space>`, '#186B65')
add('rate', '自定义评分上限', `
  <k-space><k-rate v-model="value" icon="heart" :max="3" clearable/>{{ ['未评价','一般','喜欢','非常喜欢'][value] }}</k-space>`, 2)
add('upload', '单个 PDF 文件', `
  <k-upload accept=".pdf" :limit="1" :auto-upload="false" @exceed="KMessage.warning('请先移除原文件')">
    选择 PDF<template #tip>仅选择一个文件，保留在本地</template>
  </k-upload>`)
add('transfer', '初始选中与锁定项', `
  <k-transfer v-model="value" :titles="['待分配','已分配']"
    :data="[{key:1,label:'读取',disabled:true},{key:2,label:'编辑'},{key:3,label:'发布'}]"/>`, [1, 2])
add('form', '行内查询', `
  <k-form inline :model="value" @submit="KMessage('查询：' + value.name)">
    <k-form-item label="名称" prop="name" required><k-input v-model="value.name" clearable/></k-form-item>
    <k-button type="submit" tone="primary">查询</k-button>
  </k-form>`, { name: 'Kasumi' })
add('input', '多行输入与计数', `
  <k-textarea v-model="value" :rows="4" :maxlength="80" show-count placeholder="写下今天的心情"/>`, '今天的晚霞很漂亮。')
add('number', '负数与步长', `
  <k-space><k-input-number v-model="value" :min="-10" :max="10" :step="0.5" :precision="1" aria-label="温度"/>{{ value }} ℃</k-space>`, -2.5)
add('select', '异步加载与空状态', `
  <k-space>
    <k-switch v-model="value">加载中</k-switch>
    <k-select :loading="value" :options="[]" empty-text="暂无可选班次" placeholder="选择车次"/>
  </k-space>`, true)
add('radio', '单项覆盖组颜色', `
  <k-radio-group v-model="value" button tone="success">
    <k-radio value="save">保存</k-radio><k-radio value="later" tone="warning">稍后</k-radio><k-radio value="discard" tone="danger">放弃</k-radio>
  </k-radio-group>`, 'later')
add('checkbox', '至少一项，至多两项', `
  <k-checkbox-group v-model="value" border :min="1" :max="2">
    <k-checkbox v-for="day in ['周一','周三','周五']" :key="day" :value="day">{{ day }}</k-checkbox>
  </k-checkbox-group>`, ['周三'])
add('switch', '开关文案与联动', `
  <k-space>
    <k-switch v-model="value" tone="success" active-text="已开启" inactive-text="已关闭"/>
    <k-button :disabled="!value">发送通知</k-button>
  </k-space>`, true)
add('slider', '滑块与数字输入同步', `
  <k-space vertical>
    <k-slider v-model="value" :min="0" :max="100" :step="5" tone="success" aria-label="音量"/>
    <k-input-number v-model="value" :min="0" :max="100" :step="5" aria-label="音量数值"/>
  </k-space>`, 45)

add('tree', '父子节点独立勾选', `
  <k-tree v-model="value" check-strictly show-checkbox default-expand-all
    :data="[{id:1,label:'相册',children:[{id:2,label:'春日'},{id:3,label:'夏夜'}]}]"/>
  <k-text>选中 ID：{{ value.join('、') || '无' }}</k-text>`, [2])
add('table', '列配置与空状态', `
  <k-switch v-model="value">只看未读</k-switch>
  <k-table size="small" border empty-text="所有消息均已读" :rows="value ? [] : [{title:'活动通知',status:'已读'}]"
    :columns="[{key:'title',label:'消息'},{key:'status',label:'状态',align:'right'}]"/>`, false)
add('tag', '动态增删', `
  <k-space>
    <k-tag v-for="n in value" :key="n" tone="success" closable @close="value.splice(value.indexOf(n),1)">标签 {{ n }}</k-tag>
    <k-button size="small" @click="value.push((value.at(-1) || 0) + 1)">添加标签</k-button>
  </k-space>`, [1, 2])
add('avatar', '方形与圆形', `
  <k-space><k-switch v-model="value">方形</k-switch><k-avatar v-for="tone in toneNames" :key="tone" :square="value" :tone="tone">{{ tone[0].toUpperCase() }}</k-avatar></k-space>`, true)
add('badge', '未读数与上限', `
  <k-space :gap="28">
    <k-badge :count="value" :max="9" tone="danger"><k-button @click="value = 0">全部已读</k-button></k-badge>
    <k-input-number v-model="value" :min="0" aria-label="未读数"/>
  </k-space>`, 12)
add('card', '页眉与操作区', `
  <k-card :padding="16" shadow="hover">
    <template #header>阅读清单 <k-tag>{{ value ? '已收藏' : '未收藏' }}</k-tag></template>
    老车站的约定
    <template #footer><k-button icon="star" size="small" @click="value = !value">{{ value ? '取消收藏' : '加入收藏' }}</k-button></template>
  </k-card>`, false)
add('progress', '进度与状态色', `
  <k-space vertical>
    <k-progress :value="value" :tone="value === 100 ? 'success' : 'warning'" striped show-text :height="16"/>
    <k-slider v-model="value" :step="10" aria-label="任务进度"/>
  </k-space>`, 60)
add('skeleton', '自定义占位行数', `
  <k-space vertical><k-input-number v-model="value" :min="1" :max="8" aria-label="行数"/><k-skeleton :rows="value"/></k-space>`, 4)
add('collapse', '允许同时展开', `
  <k-collapse v-model="value">
    <k-collapse-item name="a" title="第一章">樱花车站</k-collapse-item>
    <k-collapse-item name="b" title="第二章">海边来信</k-collapse-item>
  </k-collapse>`, ['a','b'])
add('empty', '清空筛选条件', `
  <k-empty v-if="value" icon="search" description="没有匹配结果" tone="warning">
    <k-button @click="value = false">清空筛选</k-button>
  </k-empty>
  <k-button v-else @click="value = true">重新筛选</k-button>`, true)
add('result', '带操作的结果页', `
  <k-result :title="value ? '同步完成' : '等待同步'" :description="value ? '记录已更新' : '有一条本地记录'"
    :tone="value ? 'success' : 'warning'" :icon="value ? 'check' : 'alert'">
    <template #extra><k-button @click="value = !value">{{ value ? '重置' : '立即同步' }}</k-button></template>
  </k-result>`, false)
add('statistic', '金额精度', `
  <k-space><k-statistic title="预算" prefix="¥ " :precision="value" :value="2390.586"/><k-input-number v-model="value" :min="0" :max="3" aria-label="小数位数"/></k-space>`, 2)
add('timeline', '切换时间顺序', `
  <k-space vertical>
    <k-switch v-model="value">倒序</k-switch>
    <k-timeline :reverse="value"><k-timeline-item v-for="n in 3" :key="n" :timestamp="n+' 月'">第 {{ n }} 期</k-timeline-item></k-timeline>
  </k-space>`, true)
add('descriptions', '纵向排列', `
  <k-switch v-model="value">标题在上</k-switch>
  <k-descriptions :vertical="value" border :column="2">
    <k-descriptions-item label="始发站">青山</k-descriptions-item><k-descriptions-item label="终点站">海岸</k-descriptions-item>
  </k-descriptions>`, true)
add('carousel', '非循环切换', `
  <k-carousel v-model="value" height="140px" :loop="false" :indicators="false">
    <k-carousel-item v-for="n in 3" :key="n"><k-frame tone="primary" background="pale">第 {{ n }} 幕</k-frame></k-carousel-item>
  </k-carousel>
  <k-text>{{ value + 1 }} / 3</k-text>`, 0)
add('image', '图片填充方式', `
  <k-space vertical>
    <k-segmented v-model="value" :options="['contain','cover','fill']"/>
    <k-image :fit="value" src="/demo/sakura-cel-blue.webp" alt="晴空蓝" style="width:220px;height:150px"/>
  </k-space>`, 'contain')

add('menu', '禁用与选中状态', `
  <k-menu v-model="value" mode="horizontal">
    <k-menu-item index="1">作品</k-menu-item><k-menu-item index="2">收藏</k-menu-item><k-menu-item index="3" disabled>草稿</k-menu-item>
  </k-menu>`, '2')
add('dropdown', '悬停展开', `
  <k-dropdown trigger="hover" placement="top" @command="value = $event">
    <k-button>排序：{{ value }}</k-button>
    <template #dropdown><k-dropdown-menu>
      <k-dropdown-item command="最新">最新</k-dropdown-item><k-dropdown-item command="最热">最热</k-dropdown-item>
    </k-dropdown-menu></template>
  </k-dropdown>`, '最新')
add('steps', '纵向步骤', `
  <k-steps vertical :active="value" @change="value = $event">
    <k-step title="下单"/><k-step title="配送中"/><k-step title="已签收"/>
  </k-steps>`, 1)
add('tabs', '保留输入草稿', `
  <k-tabs v-model="value" keep-alive>
    <k-tab-pane name="a" label="第一章"><input aria-label="第一章" placeholder="输入草稿再切换标签"/></k-tab-pane>
    <k-tab-pane name="b" label="第二章"><input aria-label="第二章" placeholder="第二章草稿"/></k-tab-pane>
  </k-tabs>`, 'a')
add('tabs', '禁用标签', `
  <k-tabs v-model="value" type="card" stretch>
    <k-tab-pane name="a" label="正文">第一章</k-tab-pane><k-tab-pane name="b" label="附录" disabled>整理中</k-tab-pane>
    <k-tab-pane name="c" label="评论">暂无评论</k-tab-pane>
  </k-tabs>`, 'a')
add('pagination', '单页自动隐藏', `
  <k-space vertical>
    <k-switch v-model="value.single" @change="value.page = 1">仅一页</k-switch>
    <k-pagination v-model="value.page" :pages="value.single ? 1 : 5" hide-on-single-page/>
  </k-space>`, { single: false, page: 1 })
add('breadcrumb', '自定义分隔符', `
  <k-space vertical>
    <k-segmented v-model="value" :options="['→','·','/']"/>
    <k-breadcrumb :separator="value"><k-breadcrumb-item href="/">首页</k-breadcrumb-item><k-breadcrumb-item>导航组件</k-breadcrumb-item><k-breadcrumb-item>当前位置</k-breadcrumb-item></k-breadcrumb>
  </k-space>`, '→')

add('message', '常驻消息', `
  <k-space>
    <k-button @click="KMessage.warning({message:'网络连接已断开',duration:0})">显示常驻提示</k-button>
    <k-button @click="KMessage.closeAll()">关闭消息</k-button>
  </k-space>`)
add('notification', '语义色与时长', `
  <k-space>
    <k-button v-for="tone in toneNames" :key="tone" :tone="tone" plain
      @click="KNotification[tone]({title:tone,message:'两秒后自动关闭',duration:2000})">{{ tone }}</k-button>
  </k-space>`)
add('messagebox', '自定义确认文案', `
  <k-button @click="KMessageBox.confirm('离开前保存修改吗？','编辑中',{confirmText:'保存',cancelText:'继续编辑'}).then(() => value = '已保存').catch(() => value = '编辑中')">离开</k-button>
  <k-text>{{ value }}</k-text>`, '编辑中')
add('drawer', '自适应宽度', `
  <k-button @click="value = true">打开宽抽屉</k-button>
  <k-drawer v-model="value" size="70vw" title="章节目录">
    <k-button @click="value = false">返回阅读</k-button>
  </k-drawer>`, false)
add('popover', '自定义面板内容', `
  <k-popover width="240px" title="今日进度">
    <template #reference><k-button>查看进度</k-button></template>
    <k-progress :value="value" show-text/><k-slider v-model="value" aria-label="阅读进度"/>
  </k-popover>`, 36)
add('popconfirm', '确认与取消事件', `
  <k-space>
    <k-popconfirm title="要发布草稿吗？" confirm-text="发布" cancel-text="暂存" @confirm="value = '已发布'" @cancel="value = '已暂存'">
      <k-button>处理草稿</k-button>
    </k-popconfirm>{{ value }}
  </k-space>`, '待处理')
add('loading', '指示器尺寸', `
  <k-slider v-model="value" :min="18" :max="72" aria-label="加载图标大小"/>
  <k-loading mode="flower" :size="value" :text="value+' px'" style="height:140px"/>`, 48)
add('alert', '实色与浅色提示', `
  <k-space vertical>
    <k-switch v-model="value">实色背景</k-switch>
    <k-alert v-for="tone in toneNames" :key="tone" :tone="tone" :solid="value" icon="alert">{{ tone }}</k-alert>
  </k-space>`, true)
add('dialog', '点击遮罩关闭', `
  <k-button @click="value = true">打开预览</k-button>
  <k-dialog v-model="value" title="预览" close-on-click-modal width="560px">点击弹窗外部即可关闭。</k-dialog>`, false)
add('tooltip', '自定义提示内容', `
  <k-tooltip placement="bottom" light>
    <k-button>查看快捷键</k-button>
    <template #content><strong>搜索组件</strong> · Ctrl + K</template>
  </k-tooltip>`)

add('novel-dialog', '调节打字速度', `
  <k-space vertical>
    <k-text>逐字间隔：{{ value }} ms（0 为立即显示）</k-text>
    <k-slider v-model="value" :max="180" :step="10" aria-label="逐字间隔"/>
    <k-novel-dialog speaker="小霞" :interval="value" text="再慢一点，等太阳沉入海面，我们就出发。" @next="KMessage.info('本句播放完毕')"/>
  </k-space>`, 70)
add('novel-choices', '对话与选项同屏', `
  <k-space vertical :gap="20">
    <k-novel-choices :options="[{label:'保存进度',value:'已保存',tone:'success'},{label:'稍后再说',value:'已暂存',tone:'warning'}]" @select="value = $event"/>
    <k-novel-dialog speaker="存档助手" :text="value" :interval="0" wait-for-choice/>
  </k-space>`, '要保存当前进度吗？')
