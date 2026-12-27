import { KMessage } from '../../src/services.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-button v-for="tone in ['info','success','warning','danger']" :key="tone" :tone="tone" plain
      @click="KMessage[tone]('这是一条 ' + tone + ' 消息')">{{ tone }}</k-button>
    <k-button @click="KMessage.closeAll()">全部关闭</k-button>
  </k-space>`, function messages() {
    return { KMessage }
  }),
  variant('常驻消息', `
  <k-space>
    <k-button @click="KMessage.warning({message:'网络连接已断开',duration:0})">显示常驻提示</k-button>
    <k-button @click="KMessage.closeAll()">关闭消息</k-button>
  </k-space>`)
]
