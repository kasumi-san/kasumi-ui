import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-row :gap="10">
    <k-col v-for="variant in ['solid','dashed','dotted','double','gradient','pixel','corner','glow','none']" :key="variant" :span="8" :mobile="12">
      <k-frame tone="primary" :variant="variant" background="pale">{{ variant }}</k-frame>
    </k-col>
  </k-row>`),
  variant('装饰与语义色', `
  <k-space vertical>
    <k-segmented v-model="value" :options="['corner','glow','pixel']"/>
    <k-space><k-frame v-for="tone in toneNames" :key="tone" :variant="value" :tone="tone">{{ tone }}</k-frame></k-space>
  </k-space>`, 'corner')
]
