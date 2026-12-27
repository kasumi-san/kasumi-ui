import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space vertical :gap="18">
    <k-space>
      <k-text bold>纵向滚动</k-text>
      <k-switch v-model="always" size="small">常显滑块</k-switch>
      <k-switch v-model="showStar" size="small">星芒装饰</k-switch>
      <k-button size="small" @click="list.scrollTo({ top: 0, behavior: 'smooth' })">回到顶部</k-button>
      <k-button size="small" @click="list.setScrollTop(list.wrapRef.scrollHeight)">移至底部</k-button>
      <k-text tone="info" size="small">{{ offset }} px</k-text>
    </k-space>
    <k-scrollbar ref="list" :height="196" :always="always" :show-star="showStar" label="星空日记" @scroll="offset = Math.round($event.scrollTop)">
      <k-space vertical :gap="8">
        <div v-for="(name, index) in diary" :key="name" class="diary-row">
          <k-icon :name="index % 2 ? 'moon' : 'star'" :size="16"/>
          <b>{{ String(index + 1).padStart(2, '0') }}</b>{{ name }}
        </div>
      </k-space>
    </k-scrollbar>
    <k-text bold>横向滚动</k-text>
    <k-scrollbar always horizontal-wheel :show-star="showStar" :size="12" label="主题画廊">
      <div class="scroll-gallery" style="display:flex; width:max-content; gap:12px">
        <template v-for="round in 2" :key="round">
          <img v-for="color in ['blue','pink','orange','green']" :key="color" loading="lazy" decoding="async"
            :src="'/demo/sakura-cel-' + color + '-small.webp'" :alt="color"/>
        </template>
      </div>
    </k-scrollbar>
    <k-space>
      <k-text bold>动态内容</k-text>
      <k-button size="small" :disabled="rows <= 1" @click="rows--">减少</k-button>
      <k-button size="small" tone="primary" @click="rows++">增加</k-button>
    </k-space>
    <k-scrollbar :max-height="120" :show-star="showStar" tone="success" always label="动态列表">
      <div v-for="n in rows" :key="n" class="diary-row">第 {{ n }} 条记录</div>
    </k-scrollbar>
  </k-space>`, function scrollbarDemo() {
    const list = ref(null)
    const always = ref(true)
    const showStar = ref(true)
    const offset = ref(0)
    const rows = ref(5)
    const diary = ['初遇晴空', '月下花园', '流星来信', '海边的风', '盛夏回响', '星夜列车', '晚霞小径', '樱花物语', '云端漫步', '银河彼岸']
    return { list, always, showStar, offset, rows, diary }
  }),
  variant('调节轨道粗细', `
  <k-space vertical>
    <k-slider v-model="value" :min="6" :max="24" aria-label="轨道粗细"/>
    <k-scrollbar height="136px" :size="value" always tone="success">
      <div v-for="n in 12" :key="n" class="diary-row">记录 {{ n }} · {{ value }}px</div>
    </k-scrollbar>
  </k-space>`, 14)
]
