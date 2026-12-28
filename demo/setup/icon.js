import { computed, ref } from 'vue'
import { iconNames, kasumiIconNames, KMessage } from '@kasumi-san/kasumi-ui'

const labels = {
  home: '首页', settings: '设置', 'chevron-left': '向左折叠', 'chevron-right': '向右展开', 'arrow-left': '返回',
  'arrow-up': '向上', 'arrow-down': '向下', 'more-horizontal': '更多', grid: '网格', menu: '菜单', arrow: '向右',
  up: '上折角', down: '下折角', container: '容器', layout: '布局', divider: '分割线', space: '间距', tabs: '标签页', pagination: '分页',
  minus: '减少', refresh: '刷新', save: '保存', upload: '上传', filter: '筛选', share: '分享', undo: '撤销', redo: '重做',
  search: '搜索', copy: '复制', plus: '添加', edit: '编辑', trash: '删除', download: '下载', check: '确认', close: '关闭',
  user: '用户', users: '用户组', 'user-plus': '添加用户', lock: '锁定', unlock: '解锁', key: '密钥', login: '登录', logout: '退出登录',
  file: '文件', 'file-text': '文档', folder: '文件夹', 'folder-open': '打开文件夹', image: '图片', paperclip: '附件', eye: '显示', 'eye-off': '隐藏',
  book: '书籍', code: '代码', link: '链接', text: '文字', tag: '标签', table: '表格', card: '卡片',
  bell: '通知', mail: '邮件', send: '发送', 'help-circle': '帮助', 'info-circle': '信息', 'check-circle': '成功', 'x-circle': '错误',
  'warning-triangle': '警告', alert: '提示', dialog: '对话框', star: '星星', heart: '爱心', rocket: '火箭',
  calendar: '日历', clock: '时间', play: '播放', pause: '暂停', stop: '停止', volume: '音量', 'volume-off': '静音', fullscreen: '全屏',
  moon: '月亮', sun: '太阳', sliders: '调节', button: '按钮', color: '色彩', border: '边框', input: '输入框', select: '选择器',
  radio: '单选框', checkbox: '复选框', switch: '开关', slider: '滑块',
  sakura: '樱花', flower: '花朵', sparkles: '星芒', 'magic-wand': '魔法棒', ribbon: '蝴蝶结',
  crown: '皇冠', 'cat-paw': '猫爪', gamepad: '游戏手柄', sword: '剑', shield: '盾牌',
  potion: '药水', crystal: '水晶', treasure: '宝箱', 'save-game': '游戏存档', dialogue: '剧情对话',
  'skip-forward': '跳过剧情', 'auto-play': '自动播放', backlog: '历史对话', affection: '好感度', achievement: '成就'
}
const exclusive = new Set(kasumiIconNames)
const groups = {
  全部: iconNames.filter(name => !exclusive.has(name)),
  导航与布局: 'home settings chevron-left chevron-right arrow-left arrow-up arrow-down more-horizontal grid menu arrow up down container layout divider space tabs pagination'.split(' '),
  常用操作: 'minus refresh save upload filter share undo redo search copy plus edit trash download check close'.split(' '),
  用户与安全: 'user users user-plus lock unlock key login logout'.split(' '),
  文件与内容: 'file file-text folder folder-open image paperclip eye eye-off book code link text tag table card'.split(' '),
  消息与状态: 'bell mail send help-circle info-circle check-circle x-circle warning-triangle alert dialog star heart rocket'.split(' '),
  时间与媒体: 'calendar clock play pause stop volume volume-off fullscreen moon sun'.split(' '),
  界面控件: 'sliders button color border input select radio checkbox switch slider'.split(' ')
}
const aliases = { settings: '配置 齿轮 gear', home: '主页 房子', 'cat-paw': '猫咪 肉球 paw', sakura: '樱桃花 cherry blossom',
  trash: '垃圾桶 移除 delete', plus: '增加 新建 add', minus: '减号', bell: '铃铛 消息', eye: '可见 查看', 'eye-off': '不可见',
  star: '收藏', heart: '喜欢', clock: '时钟', calendar: '日期', 'arrow-left': '向左 后退 back', image: '照片 photo', user: '账号 个人', refresh: '重载 reload' }

export default {
  /** 初始化图标浏览器，无入参，返回搜索、预览和复制所需的绑定。 */
  setup() {
    const query = ref('')
    const category = ref('全部')
    const color = ref('var(--k-primary)')
    const strokeWidth = ref(1.8)
    const animation = ref('')
    const size = ref(32)
    const selected = ref('sakura')
    const galleries = computed(() => {
      const term = query.value.trim().toLowerCase()
      /** 根据中英文名称和别名判断指定图标是否命中搜索词，返回布尔值。 */
      function matches(name) {
        return `${name} ${labels[name]} ${aliases[name] ?? ''}`.toLowerCase().includes(term)
      }
      return [
        { title: 'Kasumi 专属图标', names: kasumiIconNames.filter(matches) },
        { title: '普通图标', names: groups[category.value].filter(matches), categories: groups }
      ]
    })
    const count = computed(() => galleries.value.reduce((total, group) => total + group.names.length, 0))
    const previews = computed(() => {
      let tag = `<k-icon name="${selected.value}" :size="${size.value}"`
      const props = { animation: animation.value, color: color.value }
      if (selected.value !== 'sakura') {
        props.strokeWidth = strokeWidth.value
        tag += ` :stroke-width="${strokeWidth.value}"`
      }
      if (animation.value) tag += ` animation="${animation.value}"`
      const label = color.value === 'var(--k-primary)' ? '主题色' : '自定义色'
      const items = [{ label, props, code: `${tag} color="${color.value}" />` }]
      if (selected.value === 'sakura') items.push({ label: '渐变色', props: { gradient: true, animation: animation.value }, code: `${tag} gradient />` })
      return items
    })
    /** 选中图标并复制指定预览的代码，省略时复制主题色版本，返回复制任务。 */
    async function choose(name, variant) {
      selected.value = name
      try {
        await navigator.clipboard.writeText((variant ?? previews.value[0]).code)
        KMessage.success(`已复制 ${name}`)
      } catch {
        KMessage.info('请手动选择预览区代码复制')
      }
    }
    return { query, category, galleries, count, color, strokeWidth, animation, size, selected, labels, previews, choose }
  }
}
