import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <div class="palette">
    <button v-for="item in colors" :key="item.key" :style="{ '--swatch': item.hex }"
      @click="copy(item.hex)" :aria-label="'复制 ' + item.hex">
      <b>{{ item.name }}</b><span>{{ item.hex }}</span><i></i>
    </button>
  </div>`),
  variant('局部主题', `
  <k-space>
    <div v-for="name in ['blue','pink','orange','green']" :key="name" :data-k-theme="name">
      <k-tag tone="primary">{{ name }}</k-tag>
    </div>
  </k-space>`)
]
