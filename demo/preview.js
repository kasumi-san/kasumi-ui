import { createApp, ref, watch } from 'vue'
import Kasumi, { setStyle, setDarkMode, setTheme, sakuraUrl, KMessage } from '../src/index.js'
import { designs } from './designs.js'
import { initialPosts } from './views/posts.js'

const page = new URLSearchParams(location.search).get('view')
const blog = page === 'blog'
const gallery = page === 'components'
const { default: view } = gallery ? await import('./views/gallery.js') : blog ? await import('./views/blog.js') : await import('./views/dashboard.js')
const key = 'kasumi-preview-articles-v1'
document.title = `${gallery ? '组件联览' : blog ? '花见手帖' : '内容工作台'} · Kasumi UI`
document.querySelector('link[rel=icon]').href = sakuraUrl

/** 读取浏览器中的示范文章，存档缺失或损坏时返回样本。 */
function readPosts() {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(data) && data.every(item => Number.isFinite(item?.id) && typeof item.published === 'boolean' &&
      ['title','body','category','date','cover'].every(field => typeof item[field] === 'string'))) return data
  } catch { /* 非法存档不影响预览。 */ }
  return initialPosts
}

const PreviewTools = {
  template: '#preview-tools',
  /** 从本地存储恢复外观偏好，返回共用工具栏的配置与状态。 */
  setup() {
    const theme = ref(setTheme(localStorage.getItem('kasumi-theme')))
    const design = ref(setStyle(localStorage.getItem('kasumi-design')))
    const dark = ref(setDarkMode(localStorage.getItem('kasumi-mode') === 'dark'))
    const motion = localStorage.getItem('kasumi-motion')
    if (motion) document.documentElement.dataset.kMotion = motion
    const radius = localStorage.getItem('kasumi-radius')
    if (radius != null) document.documentElement.style.setProperty('--k-radius', `${Number(radius)}px`)
    watch(design, value => localStorage.setItem('kasumi-design', setStyle(value)))
    watch(theme, value => localStorage.setItem('kasumi-theme', setTheme(value)))
    watch(dark, value => localStorage.setItem('kasumi-mode', setDarkMode(value) ? 'dark' : 'light'))
    return { designs, design, theme, dark,
      colors: { blue: '晴空蓝', pink: '樱花粉', orange: '蜜柑橙', green: '薄荷绿' } }
  }
}

const app = createApp({
  components: { Preview: view, PreviewTools },
  /** 加载文章，返回当前页面类型、文章及保存操作。 */
  setup() {
    const posts = ref(gallery ? [] : readPosts())
    /** 将新增或编辑的文章写入预览存储，成功后调用关闭回调，无返回值。 */
    function save(post, close) {
      const next = [post, ...posts.value.filter(item => item.id !== post.id)]
      try { localStorage.setItem(key, JSON.stringify(next)) } catch { return close('无法写入本地存储，请检查浏览器权限或剩余空间。') }
      posts.value = next
      close()
      KMessage.success(post.published ? '已更新博客预览' : '草稿已保存')
    }
    return { blog, gallery, posts, save }
  }
})
app.use(Kasumi).mount('#app')
