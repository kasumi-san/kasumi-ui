import { KNotification } from '../../src/services.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-button v-for="position in ['top-left','top-right','bottom-left','bottom-right']" :key="position"
      @click="KNotification.success({ title: '同步完成', message: '已保存所有更改', position })">{{ position }}</k-button>
  </k-space>`, function notifications() {
    return { KNotification }
  }),
  variant('语义色与时长', `
  <k-space>
    <k-button v-for="tone in toneNames" :key="tone" :tone="tone" plain
      @click="KNotification[tone]({title:tone,message:'两秒后自动关闭',duration:2000})">{{ tone }}</k-button>
  </k-space>`)
]
