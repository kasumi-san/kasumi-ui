import { computed, ref } from 'vue'
import { kasumiIconNames, KMessage } from '@kasumi-san/kasumi-ui'

const labels = {
  sakura: '樱花', flower: '花朵', sparkles: '星芒', 'magic-wand': '魔法棒', ribbon: '蝴蝶结',
  crown: '皇冠', 'cat-paw': '猫爪', gamepad: '游戏手柄', sword: '剑', shield: '盾牌',
  potion: '药水', crystal: '水晶', treasure: '宝箱', 'save-game': '游戏存档', dialogue: '剧情对话',
  'skip-forward': '跳过剧情', 'auto-play': '自动播放', backlog: '历史对话', affection: '好感度', achievement: '成就'
}

export default {
  /** 初始化图标浏览器，无入参，返回搜索、预览和复制所需的绑定。 */
  setup() {
    const query = ref('')
    const size = ref(32)
    const selected = ref('sakura')
    const icons = computed(() => {
      const term = query.value.trim().toLowerCase()
      return kasumiIconNames.filter(name => name.includes(term) || labels[name].includes(term))
    })
    const previews = computed(() => {
      const tag = `<k-icon name="${selected.value}" :size="${size.value}"`
      const color = 'var(--k-primary)'
      const items = [{ label: '主题色', props: { color }, code: `${tag} color="${color}" />` }]
      if (selected.value === 'sakura') items.push({ label: '渐变色', props: { gradient: true }, code: `${tag} gradient />` })
      return items
    })
    /** 选中图标并复制指定预览的代码，省略时复制主题色版本，返回复制任务。 */
    async function choose(name, variant) {
      selected.value = name
      try {
        await navigator.clipboard.writeText((variant ?? previews.value[0]).code)
        KMessage.success(`已复制 ${name}`)
      } catch {
        KMessage.info('请手动选择下方代码复制')
      }
    }
    return { query, size, selected, labels, icons, previews, choose }
  }
}
