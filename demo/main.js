import { createApp, ref, shallowRef, reactive, computed, watch, nextTick, onMounted } from 'vue'
import Kasumi, { KIcon, sakuraUrl, setDarkMode, setTheme, setStyle, setIntensity } from '../src/index.js'
import { groups, loadSections } from './catalog.js'
import { reducedMotion } from '../src/motion.js'
import Charts from '@kasumi-san/kasumi-ui/charts'

const themes = { blue: '晴空蓝', pink: '樱花粉', orange: '蜜柑橙', green: '薄荷绿' }
const titles = { guide: '快速开始', theme: '主题配置', search: '搜索组件' }
const items = groups.flatMap(group => group.items)
/** 获取目录项的独立页面地址，空项对应总览。 */
function pageUrl(item) {
  return item ? `/component/${item.id}` : '/'
}

/** 从当前路径读取组件索引，未匹配时返回 -1。 */
function routeIndex() {
  return items.findIndex(item => pageUrl(item) === location.pathname.replace(/\/$/, ''))
}
const aliases = {
  anime: 'Background Backdrop Decoration ClickEffect CursorEffect PageTransition Character CharacterCard CharacterSelect AvatarFrame Affinity Level SpeechBubble Mascot Quest Achievement Reward ItemCard Rarity Inventory StatusBar DailyCheckIn Chapter SkillTree Sticker Tape Polaroid Ticket Ribbon Stamp NovelStory 看板娘 粒子 背景 角色 任务 好感度 存档 读档 剧情',
  heading: 'H1 H2 H3 H4 H5 H6 Title',
  'novel-dialog': 'NovelStage 全屏舞台', 'novel-choices': 'NovelStage 全屏舞台 删除确认',
  buttons: 'ButtonGroup', form: 'FormItem', input: 'Textarea', select: 'Option', radio: 'RadioButton RadioGroup',
  checkbox: 'CheckboxGroup', table: 'TableColumn', tabs: 'TabPane', tree: 'TreeNode', menu: 'MenuItem SubMenu MenuItemGroup',
  layout: 'Row Col', container: 'Header Aside Main Footer', steps: 'Step', dropdown: 'DropdownItem DropdownMenu',
  timeline: 'TimelineItem', collapse: 'CollapseItem', descriptions: 'DescriptionsItem', breadcrumb: 'BreadcrumbItem', carousel: 'CarouselItem'
}
const root = document.documentElement
document.querySelector('link[rel="icon"]').href = sakuraUrl
const theme = ref(setTheme(localStorage.getItem('kasumi-theme')))
const styles = { campus: '青空学园', sakura: '樱色物语', comic: '漫画时刻', terminal: '幻想终端', classic: '经典' }
const levels = { low: '轻量', medium: '标准', high: '高浓度' }
const design = ref(setStyle(localStorage.getItem('kasumi-style') || 'campus'))
const intensity = ref(setIntensity(localStorage.getItem('kasumi-intensity') || 'high'))
watch([design, intensity], ([style, level]) => {
  localStorage.setItem('kasumi-style', setStyle(style))
  localStorage.setItem('kasumi-intensity', setIntensity(level))
})
const dark = ref(localStorage.getItem('kasumi-mode') === 'dark')
const radius = ref(Number(localStorage.getItem('kasumi-radius') ?? 6))
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
const systemReduced = ref(motionQuery.matches)
motionQuery.addEventListener('change', event => { systemReduced.value = event.matches })
const savedMotion = localStorage.getItem('kasumi-motion')
const motion = ref(['reduce', 'full'].includes(savedMotion) ? savedMotion : 'system')
const reduced = computed({
  get: () => motion.value === 'system' ? systemReduced.value : motion.value === 'reduce',
  set: enabled => { motion.value = enabled ? 'reduce' : 'full' }
})
watch(motion, value => {
  if (value === 'system') {
    delete root.dataset.kMotion
    localStorage.removeItem('kasumi-motion')
  } else {
    root.dataset.kMotion = value
    localStorage.setItem('kasumi-motion', value)
  }
}, { immediate: true })
const palette = { primary: '主色 Primary', success: '成功 Success', warning: '警告 Warning', danger: '危险 Danger', info: '信息 Info', ink: '深色 Dark' }
const colors = ref([])
/** 读取生效的 CSS 变量，返回当前色板数组。 */
function readColors() {
  const style = getComputedStyle(root)
  return Object.entries(palette).map(([key, name]) => ({ key, name, hex: style.getPropertyValue(`--k-${key}`).trim().toUpperCase() }))
}

/** 同步当前配色与明暗，刷新色板，无入参及返回值。 */
function applyTheme() {
  setTheme(theme.value)
  setDarkMode(dark.value)
  colors.value = readColors()
  localStorage.setItem('kasumi-theme', theme.value)
  localStorage.setItem('kasumi-mode', dark.value ? 'dark' : 'light')
}
watch([theme, dark], applyTheme, { immediate: true, flush: 'post' })
let radiusTimer
/** 持久化最终圆角值，无入参及返回值。 */
function saveRadius() {
  clearTimeout(radiusTimer)
  localStorage.setItem('kasumi-radius', radius.value)
}
watch(radius, value => {
  root.style.setProperty('--k-radius', `${value}px`)
  clearTimeout(radiusTimer)
  radiusTimer = setTimeout(saveRadius, 180)
}, { immediate: true })
window.addEventListener('pagehide', saveRadius)

/** 根据主题键切换当前色系，无返回值。 */
function changeTheme(key) {
  theme.value = key
}

/** 切换展示页明暗模式，无入参及返回值。 */
function toggleDark() {
  dark.value = !dark.value
}

const panel = ref('')
const notice = ref('')
let timeout

/** 复制给定文本，返回复制反馈完成的 Promise。 */
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    notice.value = '已复制到剪贴板'
  } catch {
    notice.value = '复制失败，请手动选择文本'
  }
  clearTimeout(timeout)
  timeout = setTimeout(() => { notice.value = '' }, 1800)
}

const sources = reactive({})

/** 返回已载入的示例源码，色板按实际主题输出 CSS。 */
function source(item) {
  if (item.id !== 'color') return sources[item.id] ?? item.code
  return `:root {\n${colors.value.map(c => `  --k-${c.key}: ${c.hex};`).join('\n')}\n}`
}

const app = createApp({
  /** 初始化目录、搜索、主题与滚动状态，返回展示页模板绑定。 */
  setup() {
    const query = ref('')
    const index = ref(routeIndex())
    const page = computed(() => items[index.value])
    const current = computed(() => page.value?.id ?? '')
    const category = computed(() => groups.find(group => group.items.includes(page.value)))
    const includeCharts = ref(false)
    watch(panel, value => {
      if (value === 'guide') includeCharts.value = category.value?.title === '数据可视化'
    })
    const guide = computed(() => [
      `import { createApp } from 'vue'`,
      `import App from './App.vue'`,
      `import Kasumi from '@kasumi-san/kasumi-ui'`,
      `import '@kasumi-san/kasumi-ui/style.css'`,
      ...(includeCharts.value ? [
        `import Charts from '@kasumi-san/kasumi-ui/charts'`,
        `import '@kasumi-san/kasumi-ui/styles/charts.css'`
      ] : []),
      '',
      `createApp(App).use(Kasumi)${includeCharts.value ? '.use(Charts)' : ''}.mount('#app')`
    ].join('\n'))
    const sections = shallowRef([])
    const api = shallowRef(null)
    const failed = ref(false)
    watch(current, async (id, _, cleanup) => {
      let active = true
      cleanup(() => { active = false })
      sections.value = []
      failed.value = false
      if (!id) return
      try {
        const [examples, parameters] = await Promise.all([loadSections(id), import('./parameters.js')])
        if (!active) return
        api.value = { columns: parameters.parameterColumns, rows: parameters.parameterRows(id) }
        sections.value = examples
      } catch {
        if (active) failed.value = true
      }
    }, { immediate: true })
    const drawer = ref(false)
    const sidebar = ref(null)
    const expanded = reactive({})
    /** 展开或收起指定区块，首次查看时读取其运行模块原文，返回加载任务。 */
    async function toggleCode(item) {
      if (item.needsScript && !sources[item.id]) {
        try {
          const [response, { componentSource }] = await Promise.all([
            fetch(`/demo/setup/${item.id}.js`, { cache: 'force-cache' }), import('./sections.js')
          ])
          if (!response.ok) throw new Error('无法读取示例')
          sources[item.id] = componentSource(item, await response.text())
        } catch {
          notice.value = '示例源码加载失败，请重试'
          clearTimeout(timeout)
          timeout = setTimeout(() => { notice.value = '' }, 1800)
          return
        }
      }
      expanded[item.id] = !expanded[item.id]
    }
    const collapsed = reactive({})
    const themeCode = computed(() => [
      `import { setTheme, setDarkMode, setStyle, setIntensity } from '@kasumi-san/kasumi-ui'`,
      `setStyle('${design.value}')`,
      `setIntensity('${intensity.value}')`,
      `setTheme('${theme.value}')`,
      `setDarkMode(${dark.value})`,
      `document.documentElement.style.setProperty('--k-radius', '${radius.value}px')`,
      motion.value === 'system' ? 'delete document.documentElement.dataset.kMotion' : `document.documentElement.dataset.kMotion = '${motion.value}'`
    ].join('\n'))
    const results = computed(() => {
      const term = query.value.trim().replace(/^k-?(?=[A-Z])/i, '').replaceAll('-', '').toLowerCase()
      const exact = []
      const partial = []
      for (const item of items) {
        const names = `${item.name} ${item.label} ${aliases[item.id] ?? ''}`.toLowerCase().split(' ')
        if (term && names.includes(term)) exact.push(item)
        else if (names.some(name => name.includes(term))) partial.push(item)
      }
      return [...exact, ...partial]
    })

    /** 重置关键字并打开搜索面板，无参数和返回值。 */
    function openSearch() {
      query.value = ''
      panel.value = 'search'
    }

    /** 将浏览器地址同步至当前页面和目录，无参数和返回值。 */
    function syncRoute() {
      index.value = routeIndex()
      const url = pageUrl(page.value)
      if (location.pathname !== url) history.replaceState(null, '', url + location.search)
      document.title = page.value ? `${page.value.label} ${page.value.name} · Kasumi UI` : 'Kasumi UI · Vue 3 组件库'
      panel.value = ''
      drawer.value = false
      if (category.value) collapsed[category.value.title] = false
      else sidebar.value.scrollTop = 0
      nextTick(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    }

    /** 导航至指定组件或总览，保留修饰键打开新页的原生行为，无返回值。 */
    function jump(item, event) {
      if (event && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button)) return
      event?.preventDefault()
      if (location.pathname !== pageUrl(item)) history.pushState(null, '', pageUrl(item))
      syncRoute()
    }

    /** 根据区块标识滚动至当前示例或参数表，无返回值。 */
    function locate(id) {
      document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth' })
    }
    /** 确保当前入口位于可见目录内，无参数和返回值。 */
    async function reveal() {
      await nextTick()
      const active = sidebar.value.querySelector('[aria-current="page"]')
      if (!active?.offsetHeight) return
      const { top, bottom } = active.getBoundingClientRect()
      const bounds = sidebar.value.getBoundingClientRect()
      if (bottom > bounds.bottom || top < bounds.top) {
        sidebar.value.scrollBy({ top: top - bounds.top - bounds.height / 2, behavior: reducedMotion() ? 'instant' : 'smooth' })
      }
    }
    watch([current, drawer], reveal)
    onMounted(() => {
      history.scrollRestoration = 'manual'
      window.addEventListener('popstate', syncRoute)
      window.addEventListener('keydown', event => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault()
          openSearch()
        }
        if (event.key === 'Escape') drawer.value = false
      })
      syncRoute()
      reveal()
    })
    return {
      styles, levels, design, intensity, sparks: ref(false), anime: items.find(item => item.id === 'anime'),
      groups, items, collapsed, expanded, current, drawer, sidebar, jump, pageUrl, page, index, category, sections, locate,
      themes, theme, dark, radius, motion, reduced, changeTheme, toggleDark, themeCode, guide, includeCharts, titles,
      panel, query, results, openSearch, copy, notice, source, api, failed, toggleCode
    }
  }
})
app.config.globalProperties.copy = copy
app.provide('demoTheme', theme)
Object.defineProperty(app.config.globalProperties, 'colors', { get: () => colors.value })
app.component('Icon', KIcon).use(Kasumi).use(Charts).mount('#app')
