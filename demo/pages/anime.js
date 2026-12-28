import { variant, section } from '../sections.js'

export default [
  variant('学生会 · 今日委托', `
  <k-background pattern="campus" animated style="padding:clamp(12px,3vw,36px)">
    <div style="display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:center">
      <k-mascot src="/demo/character-blue.webp" name="霞" v-model="value.line"
        :lines="['欢迎来到学生会！','今天的委托是收集樱花。','记得领取奖励哦！']" />
      <div style="display:grid;gap:16px;flex:1 1 340px;min-width:0">
        <k-heading index="01" subtitle="STUDENT COUNCIL" decoration="slash">学生会终端</k-heading>
        <k-character-card title="霞 · 学园记录员">
          <k-space><k-level :value="24"/><k-rarity :value="5"/></k-space>
          <k-status-bar :value="value.reward ? 100 : 75"/>
          <k-affinity :value="value.quest ? 90 : 60"/>
        </k-character-card>
        <k-daily-check-in title="今日出勤" :done="value.day" @claim="value.day=true"/>
        <k-quest title="收集樱花" :done="value.quest" @claim="value.quest=true">完成委托可获得 30 点好感度</k-quest>
        <k-reward title="委托奖励 · EXP +25" :disabled="!value.quest" :done="value.reward" @claim="value.reward=true"/>
        <k-achievement :title="value.reward ? '成就解锁 · 初次相遇' : '待解锁 · 初次相遇'" :done="value.reward"/>
        <k-button :disabled="!value.reward" @click="value.quest=value.reward=value.day=false">重置体验</k-button>
      </div>
    </div>
  </k-background>`, { line: 0, day: false, quest: false, reward: false }),
  variant('学生证 · 资料与确认框', `
  <k-card>
    <template #header><k-heading subtitle="STUDENT PROFILE" decoration="diamond">学生档案</k-heading></template>
    <k-space vertical>
      <label>昵称 <k-input v-model="value.name" placeholder="请输入昵称"/></label>
      <k-switch v-model="value.notice">接收学园公告</k-switch>
      <k-divider tone="primary"><k-decoration type="sakura"/></k-divider>
      <k-space><k-button tone="primary" :disabled="!value.name.trim()" @click="value.open=true">更新资料</k-button><span role="status">{{value.saved}}</span></k-space>
    </k-space>
  </k-card>
  <k-dialog v-model="value.open" title="确认更新">
    将昵称改为「{{value.name}}」，{{value.notice ? '接收' : '不接收'}}学园公告？
    <template #footer><k-button @click="value.open=false">取消</k-button><k-button tone="primary" @click="value.saved='已更新：'+value.name;value.open=false">确认</k-button></template>
  </k-dialog>`, { name: '霞', notice: true, open: false, saved: '' }),
  variant('章节 · 选角与转场', `
  <k-space vertical>
    <k-character-select v-model="value.role" :options="[{label:'晴空',value:'blue',src:'/demo/character-blue.webp'},{label:'樱花',value:'pink',src:'/demo/character-pink.webp'}]"/>
    <k-chapter v-model="value.chapter" :options="[{label:'序章',value:0},{label:'第一章',value:1}]"/>
    <k-page-transition type="diagonal">
      <k-background :key="value.role+value.chapter" :pattern="value.role==='pink'?'sakura':'summer'" animated style="padding:24px">
        <k-character :src="'/demo/character-'+value.role+'.webp'" name="学园记录员" style="height:210px;margin:auto"/>
        <k-speech-bubble>{{ value.chapter ? '放学后，一起去看樱花吧。' : '这是我们第一次见面的地方。' }}</k-speech-bubble>
      </k-background>
    </k-page-transition>
    <k-skill-tree v-model="value.skill" :options="[{label:'观察',value:0,children:[{label:'记录',value:1},{label:'未解锁',value:2,disabled:true}]}]"/>
  </k-space>`, { role: 'blue', chapter: 0, skill: 0 }),
  variant('剧情 · 花瓣来信', `
  <k-novel-story v-model="value" save-key="demo-letter-v1" @end="value=0" :lines="[
    { chapter:'01 · 花瓣来信', speaker:'霞', text:'这封信，是从明年的春天寄来的。', background:'/demo/sakura-cel-blue-small.webp', cast:[{name:'霞',src:'/demo/character-blue.webp'},{name:'樱',src:'/demo/character-pink.webp',flip:true}] },
    { speaker:'樱', text:'怎么可能？', effect:'shake', background:'/demo/sakura-cel-blue-small.webp', cast:[{name:'霞',src:'/demo/character-blue.webp'},{name:'樱',src:'/demo/character-pink.webp',flip:true}] },
    { chapter:'02 · 约定', speaker:'霞', text:'那就等樱花开了，再一起拆开吧。', effect:'emphasis', background:'/demo/sakura-cel-pink-small.webp', cast:[{name:'霞',src:'/demo/character-blue.webp'}] }
  ]"/>`, 0),
  section('收藏室 · 道具与纸艺', `
  <k-space vertical>
    <k-inventory>
      <k-item-card title="纪念徽章"><k-avatar-frame style="width:72px"><img src="/demo/character-green.webp" alt="薄荷"/></k-avatar-frame></k-item-card>
      <k-item-card title="学园祭入场券"><k-ticket>NO. 0425</k-ticket></k-item-card>
      <k-item-card title="纪念照"><k-polaroid><img src="/demo/sakura-cel-orange-small.webp" width="150" alt="蜜柑橙"/>夏日祭</k-polaroid></k-item-card>
    </k-inventory>
    <k-space><k-sticker>放课后</k-sticker><k-tape>收藏册</k-tape><k-ribbon>限定</k-ribbon><k-stamp>已收集</k-stamp></k-space>
    <k-space><k-decoration v-for="type in ['slash','cross','diamond','sparkle','triangle','petal','sakura']" :key="type" :type="type"/></k-space>
  </k-space>`),
  variant('看板娘 · 表情', `
  <k-space>
    <k-mascot v-model="value.index" :expression="value.mood" :lines="['我是霞！','今天是什么心情？']"/>
    <k-space style="flex:1 1 180px">
      <k-button v-for="(name,mood) in {normal:'平常',happy:'开心',shy:'害羞',surprised:'惊讶',sleepy:'困倦',cry:'哭泣'}" :key="mood" :tone="mood===value.mood?'primary':''" @click="value.mood=mood">{{name}}</k-button>
    </k-space>
  </k-space>`, { index: 0, mood: 'happy' }),
  variant('背景与指针特效', `
  <k-space vertical>
    <k-space>
      <k-switch v-model="value.backdrop">全屏装饰</k-switch>
      <k-backdrop :intensity="value.backdrop ? 0.6 : 0" :pattern="value.pattern" :animated="value.backdrop"/>
      <k-switch v-model="value.click">点击星光</k-switch><k-switch v-model="value.trail">花瓣轨迹</k-switch>
      <k-click-effect :disabled="!value.click"/><k-cursor-effect type="sakura" :disabled="!value.trail"/>
    </k-space>
    <k-space><k-button v-for="p in ['campus','sakura','grid','summer','star','dream','geometry','comic','notebook','night']" :key="p" @click="value.pattern=p">{{ p }}</k-button></k-space>
    <k-background :pattern="value.pattern" :intensity="1" animated style="min-height:210px"/>
  </k-space>`, { pattern: 'sakura', click: false, trail: false, backdrop: false })
]
