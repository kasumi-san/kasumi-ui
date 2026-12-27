import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-row :gap="8">
    <k-col v-for="src in sources" :key="src" :span="12" :mobile="24">
      <k-image lazy :src="src" :srcset="src.replace('.webp','-small.webp') + ' 1280w, ' + src + ' 2800w'"
        sizes="(max-width: 640px) 100vw, 45vw" :preview-src-list="sources" alt="点击预览主题插画"/>
    </k-col>
  </k-row>`, function imagesDemo() {
    const sources = ['/demo/sakura-cel-blue.webp', '/demo/sakura-cel-pink.webp']
    return { sources }
  }),
  variant('图片填充方式', `
  <k-space vertical>
    <k-segmented v-model="value" :options="['contain','cover','fill']"/>
    <k-image lazy :fit="value" src="/demo/sakura-cel-blue-small.webp" alt="晴空蓝" style="width:220px;height:150px"/>
  </k-space>`, 'contain')
]
