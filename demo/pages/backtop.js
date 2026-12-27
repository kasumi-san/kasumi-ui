import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-text>向下滚动 380px 后，点击页面右下角的箭头返回顶部。</k-text>
  <k-space vertical style="min-height:100vh;justify-content:space-around;margin-top:16px">
    <div v-for="n in 12" :key="n" class="diary-row">滚动示例 · {{ n }} / 12</div>
  </k-space>
  <k-backtop :visibility-height="380" :bottom="28"/>`),
  variant('指定滚动容器', `
  <div id="chapter-list" style="height:160px;overflow:auto">
    <p v-for="n in 30" :key="n" style="padding:12px">第 {{ n }} 章</p>
  </div>
  <k-backtop target="#chapter-list" :visibility-height="60" :bottom="88">↑</k-backtop>`)
]
