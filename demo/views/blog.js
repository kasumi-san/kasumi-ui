import { computed, ref } from 'vue'
import Landscape from './landscape.js'

export default {
  components: { Landscape }, props: { posts: Array },
  /** 筛选公开文章，按月份归档，返回阅读与筛选状态。 */
  setup(props) {
    const published = computed(() => props.posts.filter(post => post.published))
    const query = ref('')
    const tag = ref('全部')
    const month = ref('')
    const current = ref(null)
    const tags = computed(() => ['全部', ...new Set(published.value.map(p => p.category))])
    const months = computed(() => [...new Set(published.value.map(p => p.date.slice(0,7)))].sort().reverse())
    const results = computed(() => published.value.filter(p => (tag.value === '全部' || p.category === tag.value) &&
      p.date.startsWith(month.value) && `${p.title} ${p.body}`.toLowerCase().includes(query.value.toLowerCase().trim())))
    /** 清空所有筛选条件，无入参和返回值。 */
    function clear() { tag.value = '全部'; month.value = ''; query.value = '' }
    return { published, query, tag, tags, month, months, results, current, clear }
  },
  template: `
  <div class="journal">
    <div class="cover"><landscape scene="spring"/><div><small>HANAMI　/　JOURNAL</small><h1>花见手帖</h1><p>记录旅途、设计，和沿途的光。</p></div></div>
    <div class="story-grid">
      <section>
        <div class="row"><k-heading marker="sakura">最近文章</k-heading><k-segmented v-model="tag" :options="tags" aria-label="按分类筛选" size="small"/></div>
        <k-button v-if="month" size="small" @click="month=''">{{month}}　×</k-button>
        <k-card v-for="post in results" :key="post.id" class="post" shadow="hover">
          <landscape :scene="post.cover"/>
          <div><small><k-icon name="calendar" :size="14"/> {{post.date}}　·　{{post.category}}</small>
            <h2><button @click="current=post">{{post.title}}</button></h2>
            <p>{{post.body.split('\\n')[0]}}</p>
            <span>阅读全文 <k-icon name="arrow" :size="15"/></span>
          </div>
        </k-card>
        <k-empty v-if="!results.length" description="没有符合条件的文章" icon="sakura"><k-button @click="clear">清除筛选</k-button></k-empty>
      </section>
      <aside>
        <k-card class="profile"><k-avatar src="/demo/character-blue.webp" alt="霞"/><h2>霞 · Kasumi</h2><p>前端开发者，喜欢画画和坐慢车。</p>
          <small>{{published.length}} 篇文章　 /　 {{tags.length-1}} 个分类</small></k-card>
        <k-input v-model="query" clearable prefix-icon="search" placeholder="搜索标题或正文" aria-label="搜索标题或正文"/>
        <k-card><k-heading marker="sparkle" :level="3">时间归档</k-heading>
          <button class="archive" v-for="m in months" :key="m" :aria-pressed="month===m" @click="month=month===m?'':m">{{m.replace('-',' 年 ')}} 月 <span>{{published.filter(post=>post.date.startsWith(m)).length}}</span></button>
        </k-card>
      </aside>
    </div>
    <k-dialog class="reader" width="740px" title="花见手帖" :model-value="!!current" @update:model-value="current=null">
      <article v-if="current"><landscape :scene="current.cover"/><h2>{{current.title}}</h2><small>{{current.date}}　·　{{current.category}}</small><p>{{current.body}}</p></article>
      <template #footer><k-button @click="current=null">返回文章列表</k-button></template>
    </k-dialog>
  </div>`
}
