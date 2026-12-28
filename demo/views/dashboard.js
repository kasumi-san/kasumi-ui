import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { KAreaChart, KDonutChart, KSparkline } from '../../src/charts.js'

const periods = [{ label: '近 7 天', value: 7 }, { label: '近 14 天', value: 14 }]
const traffic = [1120,1330,980,1630,1520,2110,1820,1760,2290,1980,2850,2430,3040,3268]
const visitors = [520,680,485,890,840,1120,940,850,1200,1050,1600,1190,1570,1830]
const channels = [
  { name: '搜索引擎', value: 42, color: 'var(--k-primary)' }, { name: '直接访问', value: 28, color: 'var(--k-air)' },
  { name: '社交媒体', value: 19, color: 'var(--k-accent)' }, { name: '其他来源', value: 11, color: '#f6b178' }
]
const metrics = [
  { label: '浏览量', icon: 'eye', data: traffic, color: 'var(--k-primary)' },
  { label: '访客数', icon: 'users', data: visitors, color: '#9073e1' },
  { label: '新增关注', icon: 'user-plus', data: [24,38,22,32,27,34,50,38,48,34,41,58,43,65], color: '#199c88' },
  { label: '收藏次数', icon: 'heart', data: [32,26,51,63,54,66,59,60,53,85,74,92,78,104], color: '#eb7e9c' }
]

export default {
  components: { KAreaChart, KDonutChart, KSparkline },
  props: { posts: Array }, emits: ['save'],
  /** 聚合所选时间段的样本，并返回文章检索和编辑表单绑定。 */
  setup(props, { emit }) {
    const viewport = window.matchMedia('(max-width: 700px)')
    const narrow = ref(viewport.matches)
    const drawer = ref(false)
    const collapsed = ref(false)
    const compact = computed(() => !narrow.value && collapsed.value)
    const main = ref(null)
    /** 根据断点变化切换导航容器，清理抽屉的模态状态，无返回值。 */
    function resize(event) {
      drawer.value = false
      narrow.value = event.matches
    }
    viewport.addEventListener('change', resize)
    onBeforeUnmount(() => viewport.removeEventListener('change', resize))

    /** 切换当前设备的菜单展开状态，无入参和返回值。 */
    function toggleMenu() {
      if (narrow.value) drawer.value = !drawer.value
      else collapsed.value = !collapsed.value
    }
    const days = ref(7)
    const section = ref('overview')
    const headings = { overview: '内容工作台', data: '访问分析', posts: '文章管理', drafts: '草稿箱' }
    const sources = computed(() => channels.map((item, i) => ({ ...item, value: days.value === 7 ? item.value : [38,31,21,10][i] })))
    const query = ref('')
    const filter = ref('全部')
    const open = ref(false)
    const draft = ref({})
    const error = ref('')
    watch(section, value => {
      main.value.$el.scrollTop = 0
      filter.value = value === 'drafts' ? '草稿' : '全部'
      query.value = ''
    })
    const totals = computed(() => metrics.map(item => {
      const data = item.data.slice(-days.value)
      return { ...item, data, total: data.reduce((sum, n) => sum + n, 0).toLocaleString('zh-CN') }
    }))
    const categories = computed(() => totals.value[0].data.map((_, i) => `06/${22 - days.value + i}`))
    const series = computed(() => totals.value.slice(0,2).map(item => ({ name: item.label, data: item.data, color: item.color })))
    const rows = computed(() => props.posts.filter(post => (filter.value === '全部' || post.published === (filter.value === '已发布')) && post.title.toLowerCase().includes(query.value.trim().toLowerCase())))

    /** 复制选中文章或生成空草稿，打开编辑框，无返回值。 */
    function edit(post) {
      draft.value = post ? { ...post } : { title: '', body: '', category: '日常', published: false, views: 0, cover: 'spring' }
      error.value = ''
      open.value = true
    }

    /** 检查当前草稿，将有效内容交给父级存储；保留失败提示，无入参和返回值。 */
    function submit() {
      const title = draft.value.title.trim()
      const body = draft.value.body.trim()
      if (!title || !body) { error.value = '请填写标题和正文。'; return }
      const date = new Date().toLocaleDateString('sv-SE')
      emit('save', { ...draft.value, title, body, id: draft.value.id ?? Date.now(), date }, reason => {
        if (reason) error.value = reason
        else {
          open.value = false
          if (section.value === 'data' || (section.value === 'drafts' && draft.value.published)) section.value = 'posts'
          query.value = ''
          filter.value = section.value === 'drafts' ? '草稿' : '全部'
        }
      })
    }
    return { main, narrow, drawer, compact, toggleMenu, section, headings, days, periods, totals, categories, series, sources, query, filter, rows, edit, draft, open, submit, error }
  },
  template: `
    <k-container class="desk" :class="{'is-compact':compact}">
      <component :is="narrow ? 'KDrawer' : 'KAside'" id="desk-menu" class="rail k-scroll-style"
        v-bind="narrow ? {direction:'left',size:'min(290px,88vw)',title:'工作台导航',modelValue:drawer} : {}" @update:model-value="drawer=$event">
        <a href="/" class="logo" aria-label="返回 Kasumi UI 组件总览"><k-icon name="sakura" gradient :size="34"/><template v-if="!compact">Kasumi <span>UI</span></template></a>
        <k-menu v-model="section" aria-label="工作台导航" @select="drawer=false">
          <small class="rail-caption">工作空间</small>
          <k-menu-item index="overview" icon="grid" title="工作台">工作台</k-menu-item>
          <k-menu-item index="data" icon="eye" title="访问分析">访问分析</k-menu-item>
          <small class="rail-caption">内容管理</small>
          <k-menu-item index="posts" icon="file-text" title="文章管理">文章管理</k-menu-item>
          <k-menu-item index="drafts" icon="folder" title="草稿箱">草稿箱<template #description>{{posts.filter(p=>!p.published).length}}</template></k-menu-item>
        </k-menu>
        <div class="rail-bottom">
          <div v-if="narrow" class="rail-settings"><small>外观设置</small><slot/></div>
          <a href="?view=blog" class="rail-link" aria-label="个人博客" title="个人博客"><k-icon name="book"/><template v-if="!compact">个人博客 <k-icon name="arrow" :size="15"/></template></a>
          <a href="/" class="rail-link" aria-label="组件总览" title="组件总览"><k-icon name="layout"/><template v-if="!compact">组件总览 <k-icon name="arrow" :size="15"/></template></a>
        </div>
      </component>
      <k-container vertical class="desk-right">
        <k-header class="desk-header">
          <button class="menu-toggle" aria-controls="desk-menu" :aria-expanded="narrow ? drawer : !compact" :aria-label="narrow ? '打开菜单' : compact ? '展开菜单' : '收起菜单'" @click="toggleMenu"><k-icon name="menu" :size="21"/></button>
          <div class="location"><span>企业后台</span><k-icon name="chevron-right" :size="15"/><b>{{headings[section]}}</b></div>
          <slot v-if="!narrow"/>
          <div class="identity"><k-avatar tone="primary">霞</k-avatar><div><b>花见手帖</b><small>管理员</small></div></div>
        </k-header>
        <k-main ref="main" class="desk-main k-scroll-style" aria-label="工作台内容" tabindex="0">
          <div class="dashboard">
      <div class="row lead">
        <div><h1>{{headings[section]}}</h1><p>{{section==='overview'||section==='data'?'2026 年 6 月 21 日 · 示例数据':'花见手帖 · 本地内容'}}</p></div>
        <k-button tone="primary" icon="plus" @click="edit()">新建文章</k-button>
      </div>
      <template v-if="section==='overview'||section==='data'">
      <div class="row period"><k-heading marker="sparkle">数据概览</k-heading><k-segmented v-model="days" size="small" :options="periods" aria-label="统计周期"/></div>
      <div class="metrics">
        <k-card v-for="item in totals" :key="item.label" :style="{'--metric':item.color}">
          <div class="metric-name"><k-icon :name="item.icon" :size="16"/>{{item.label}}</div>
          <b>{{item.total}}</b><k-sparkline :height="38" :data="item.data" :palette="[item.color]" :aria-label="item.label+'趋势'" smooth area/>
        </k-card>
      </div>
      <div class="charts">
        <k-card><div class="row"><k-heading :level="3">访问趋势</k-heading><small>{{ categories[0] }} — 06/21</small></div>
          <k-area-chart smooth :height="235" :fill-opacity="0.21" :categories="categories" :series="series" aria-label="浏览量和访客数"/>
        </k-card>
        <k-card><k-heading :level="3">访问来源</k-heading>
          <div class="sources"><k-donut-chart :height="186" :legend="false" :data="sources" :inner-radius="0.75" :pad-angle="2" center-text="渠道占比"/>
          <ul><li v-for="s in sources" :key="s.name"><i :style="{background:s.color}"></i>{{s.name}}<b>{{s.value}}%</b></li></ul></div>
        </k-card>
      </div>
      </template>
      <k-card v-if="section!=='data'" class="articles">
        <div class="row"><k-heading :level="3">文章管理</k-heading>
          <k-space><k-segmented v-if="section!=='drafts'" v-model="filter" size="small" :options="['全部','已发布','草稿']" aria-label="发布状态"/>
          <k-input v-model="query" clearable size="small" prefix-icon="search" placeholder="搜索文章标题" aria-label="搜索文章标题"/></k-space>
        </div>
        <k-table :rows="rows" empty-text="没有匹配的文章">
          <k-table-column prop="title" label="文章标题"/><k-table-column prop="category" label="分类"/>
          <k-table-column prop="published" label="状态"><template #default="{row}"><k-tag :tone="row.published?'success':'info'" size="small">{{row.published?'已发布':'草稿'}}</k-tag></template></k-table-column>
          <k-table-column prop="views" label="浏览量" sortable/><k-table-column prop="date" label="更新时间" sortable/>
          <k-table-column label="操作" align="right"><template #default="{row}"><k-button text size="small" tone="primary" icon="edit" @click="edit(row)">编辑</k-button></template></k-table-column>
        </k-table>
      </k-card>
      <k-dialog v-model="open" :title="draft.id?'编辑文章':'新建文章'" width="580px">
        <form id="article-editor" @submit.prevent="submit">
          <label>标题<k-input v-model="draft.title" maxlength="64" placeholder="为文章起一个标题"/></label>
          <k-segmented aria-label="文章分类" v-model="draft.category" :options="['日常','旅行','设计']"/>
          <label>正文<k-textarea v-model="draft.body" :rows="7" maxlength="5000" show-count placeholder="记录此刻的想法…"/></label>
          <k-switch v-model="draft.published">在个人博客中展示</k-switch>
          <k-alert v-if="error" tone="danger">{{error}}</k-alert>
        </form>
        <template #footer><k-button @click="open=false">取消</k-button><k-button type="submit" form="article-editor" tone="primary">保存{{draft.published?'并发布':'草稿'}}</k-button></template>
      </k-dialog>
            <footer class="desk-credit">演示数据仅保存在当前浏览器</footer>
          </div>
        </k-main>
      </k-container>
    </k-container>`
}
