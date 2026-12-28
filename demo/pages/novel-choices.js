import model from '../setup/novel-choices.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-button tone="primary" @click="open = true">全屏体验</k-button>
    <k-text>背景与边框不透明度：{{ opacity }}%</k-text>
    <k-slider v-model="opacity" aria-label="选项背景与边框不透明度" style="width:160px"/>
    <k-button :tone="tone" plain @click="palette = true">语义色：{{ tone }}</k-button>
    <k-button tone="danger" plain @click="confirming = true">删除存档</k-button>
    <span role="status">{{ result }}</span>
  </k-space>
  <k-novel-stage v-model="open" label="选择去向">
    <k-novel-choices :opacity="opacity / 100" :options="options" :tone="tone" @select="route = $event; open = false" />
  </k-novel-stage>
  <k-novel-stage v-model="palette" label="选择选项语义色">
    <k-novel-choices :opacity="opacity / 100" :options="colors" @select="tone = $event; palette = false; route = ''" />
  </k-novel-stage>
  <k-novel-stage v-model="confirming" label="你真的要删除吗？" @open="result = ''">
    <k-novel-choices :opacity="opacity / 100" :options="actions" @select="choose" />
    <k-novel-dialog speaker="删除确认" text="你真的要删除吗？" :interval="0" wait-for-choice>
      <k-space><k-tag tone="danger">存档 01</k-tag><strong>老车站的约定</strong></k-space>
    </k-novel-dialog>
  </k-novel-stage>
  <div class="novel-scene">
    <k-novel-choices v-if="!route" :opacity="opacity / 100" :options="options" :tone="tone" @select="route = $event" />
    <k-novel-dialog v-else speaker="小霞" :text="replies[route]" @next="route = ''" />
  </div>`, model),
  variant('对话与选项同屏', `
  <k-space vertical :gap="20">
    <k-novel-choices :options="[{label:'保存进度',value:'已保存',tone:'success'},{label:'稍后再说',value:'已暂存',tone:'warning'}]" @select="value = $event"/>
    <k-novel-dialog speaker="存档助手" :text="value" :interval="0" wait-for-choice/>
  </k-space>`, '要保存当前进度吗？')
]
