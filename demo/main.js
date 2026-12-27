import { createApp, ref, reactive, computed, watch, nextTick, onMounted } from 'vue'
import Kasumi, { KIcon, setTheme } from '../src/index.js'
import { groups } from './examples.js'
import { parameterColumns, parameterRows } from './parameters.js'
import { reducedMotion } from '../src/motion.js'

const themes = { blue: '晴空蓝', pink: '樱花粉', orange: '蜜柑橙', green: '薄荷绿' }
const titles = { guide: '快速开始', theme: '主题配置', search: '搜索组件' }
const items = groups.flatMap(group => group.items)
const aliases = {
  'novel-dialog': 'NovelStage 全屏舞台', 'novel-choices': 'NovelStage 全屏舞台 删除确认',
  buttons: 'ButtonGroup', form: 'FormItem', input: 'Textarea', select: 'Option', radio: 'RadioButton RadioGroup',
  checkbox: 'CheckboxGroup', table: 'TableColumn', tabs: 'TabPane', tree: 'TreeNode', menu: 'MenuItem SubMenu MenuItemGroup',
  layout: 'Row Col', container: 'Header Aside Main Footer', steps: 'Step', dropdown: 'DropdownItem DropdownMenu',
  timeline: 'TimelineItem', collapse: 'CollapseItem', descriptions: 'DescriptionsItem', breadcrumb: 'BreadcrumbItem', carousel: 'CarouselItem'
}
const guide = `import { createApp } from 'vue'
import Kasumi from 'kasumi-ui'
import 'kasumi-ui/style.css'
import App from './App.vue'

createApp(App).use(Kasumi).mount('#app')`
const root = document.documentElement
const theme = ref(setTheme(localStorage.getItem('kasumi-theme')))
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

/** 同步当前配色、明暗与圆角至页面和本地存储，无入参及返回值。 */
function applyTheme() {
  setTheme(theme.value)
  root.classList.toggle('dark', dark.value)
  root.style.setProperty('--k-radius', `${radius.value}px`)
  colors.value = readColors()
  localStorage.setItem('kasumi-theme', theme.value)
  localStorage.setItem('kasumi-mode', dark.value ? 'dark' : 'light')
  localStorage.setItem('kasumi-radius', radius.value)
}
watch([theme, dark, radius], applyTheme, { immediate: true, flush: 'sync' })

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

/** 返回示例源码，色板按实际主题输出 CSS。 */
function source(item) {
  if (item.id !== 'color') return item.code
  return `:root {\n${colors.value.map(c => `  --k-${c.key}: ${c.hex};`).join('\n')}\n}`
}

const app = createApp({
  /** 初始化目录、搜索、主题与滚动状态，返回展示页模板绑定。 */
  setup() {
    const query = ref('')
    const current = ref('button')
    const drawer = ref(false)
    const sidebar = ref(null)
    const expanded = reactive({})
    const details = reactive({})
    const collapsed = reactive({})
    const themeCode = computed(() => [
      `import { setTheme } from 'kasumi-ui'`,
      `setTheme('${theme.value}')`,
      `document.documentElement.style.setProperty('--k-radius', '${radius.value}px')`,
      motion.value === 'system' ? 'delete document.documentElement.dataset.kMotion' : `document.documentElement.dataset.kMotion = '${motion.value}'`
    ].join('\n'))
    const results = computed(() => {
      const term = query.value.trim().replace(/^k-?(?=[A-Z])/i, '').replaceAll('-', '').toLowerCase()
      return items.filter(item => `${item.name} ${item.label} ${aliases[item.id] ?? ''}`.toLowerCase().includes(term))
    })

    /** 重置关键字并打开搜索面板，无参数和返回值。 */
    function openSearch() {
      query.value = ''
      panel.value = 'search'
    }

    /** 将指定示例滚动到页首并更新地址，无返回值。 */
    function jump(item) {
      panel.value = ''
      drawer.value = false
      collapsed[groups.find(group => group.items.includes(item)).title] = false
      current.value = item.id
      history.replaceState(null, '', `#${item.id}`)
      nextTick(() => document.getElementById(item.id).scrollIntoView())
    }

    /** 复位页面和目录位置，无参数和返回值。 */
    function home() {
      drawer.value = false
      history.replaceState(null, '', location.pathname)
      window.scrollTo(0, 0)
      sidebar.value.scrollTop = 0
    }

    /** 根据屏幕上方示例位置高亮目录，无输入和返回值。 */
    function track() {
      const entry = items.findLast(item => document.getElementById(item.id).getBoundingClientRect().top <= 112)
      current.value = entry?.id ?? 'button'
    }
    watch([current, drawer], async () => {
      await nextTick()
      const active = sidebar.value.querySelector('[aria-current="page"]')
      if (!active?.offsetHeight) return
      const { top, bottom } = active.getBoundingClientRect()
      const bounds = sidebar.value.getBoundingClientRect()
      if (bottom > bounds.bottom || top < bounds.top) {
        sidebar.value.scrollBy({ top: top - bounds.top - bounds.height / 2, behavior: reducedMotion() ? 'instant' : 'smooth' })
      }
    })
    onMounted(() => {
      window.addEventListener('scroll', track, { passive: true })
      window.addEventListener('keydown', event => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault()
          openSearch()
        }
        if (event.key === 'Escape') drawer.value = false
      })
      const requested = items.find(item => `#${item.id}` === location.hash)
      if (requested) jump(requested)
    })
    return {
      groups, items, collapsed, expanded, current, drawer, sidebar, home, jump,
      themes, theme, dark, radius, motion, reduced, changeTheme, toggleDark, themeCode, guide, titles,
      panel, query, results, openSearch, copy, notice, source, details, parameterColumns, parameterRows
    }
  }
})
app.config.globalProperties.copy = copy
Object.defineProperty(app.config.globalProperties, 'colors', { get: () => colors.value })
app.component('Icon', KIcon).use(Kasumi).mount('#app')
