import { ref } from 'vue'
import { KMessage, KNotification } from '../../src/services.js'

const stages = ['撰写', '校对', '发布']
const tags = ['旅行', '设计', '日常', '摄影'].map(label => ({ label, value: label }))
const members = ['霞', '小樱', '千夏', '凛', '澪'].map((label, key) => ({ key, label }))

/** 返回一份独立的预览数据，不写入工作台的文章和草稿。 */
function initial() {
  return { title: '春天的最后一场花雨', tags: ['日常', '摄影'], date: '', time: '09:30', score: 4,
    scope: '公开', comments: true, notify: true, step: 1, progress: [100,68,45,30,5], page: 2, files: [2], editors: [0, 1], loading: false, details: false }
}

export default {
  /** 提供联览控件绑定、反馈与重置操作，无入参，返回模板状态。 */
  setup() {
    const state = ref(initial())
    const revision = ref(0)
    const drawer = ref(false)
    /** 重置联动数据与组件的内部状态，无参数及返回值。 */
    function reset() {
      state.value = initial()
      revision.value++
      KMessage.success('已重置示例')
    }
    /** 根据选择的命令演示两种反馈服务，无返回值。 */
    function feedback(command) {
      const message = state.value.title || '未命名文章'
      if (command === 'toast') KMessage.success({ message, countdown: true })
      else KNotification({ title: '预览通知', message, tone: 'primary' })
    }
    return { state, revision, drawer, stages, tags, members, feedback, reset }
  },
  template: `
    <div class="gallery" :key="revision">
      <div class="wide row">
        <k-heading :level="1" marker="sakura">组件联览</k-heading>
        <k-button size="small" icon="refresh" @click="reset">重置示例</k-button>
      </div>
      <k-card class="wide">
        <k-steps :active="state.step" @change="state.step=$event">
          <k-step title="撰写" description="填写基本信息"/><k-step title="校对" description="检查文章和附件"/><k-step title="发布" description="预览发布效果"/>
        </k-steps>
      </k-card>
      <k-card>
        <template #header><k-heading>表单与选择</k-heading><a href="/component/select">选择器 →</a></template>
        <div class="field"><span>文章标题</span><k-input v-model="state.title" aria-label="文章标题" prefix-icon="edit" clearable maxlength="32" show-count/></div>
        <div class="field"><span>文章标签</span><k-select multiple filterable clearable v-model="state.tags" :options="tags" placeholder="选择标签"/></div>
        <div class="field"><span>定时发布</span><k-space><k-date-picker v-model="state.date" clearable/><k-time-picker v-model="state.time" :step="5"/></k-space></div>
        <k-radio-group v-model="state.scope" border size="small"><k-radio value="公开">公开</k-radio><k-radio value="仅成员">仅成员</k-radio><k-radio value="私密">私密</k-radio></k-radio-group>
        <k-space><k-checkbox v-model="state.comments">允许评论</k-checkbox><k-switch v-model="state.notify">开启通知</k-switch></k-space>
      </k-card>
      <k-card>
        <template #header><k-heading>状态与反馈</k-heading><a href="/component/alert">提示 →</a></template>
        <k-space :gap="16"><k-badge :count="state.editors.length"><k-avatar>霞</k-avatar></k-badge><b>{{state.title || '未命名文章'}}</b></k-space>
        <k-space><k-tag tone="primary">{{state.scope}}</k-tag><k-tag tone="success" v-if="state.comments">可评论</k-tag><k-tag v-for="tag in state.tags" :key="tag" closable @close="state.tags=state.tags.filter(v=>v!==tag)">{{tag}}</k-tag></k-space>
        <k-alert :tone="['info','warning','success'][state.step]" :icon="state.step===2?'check':'alert'">{{ stages[state.step] }}阶段 · {{state.date || '今天'}} {{state.time}} · {{state.notify?'通知已开启':'通知已关闭'}}</k-alert>
        <k-rate v-model="state.score" show-score clearable/>
        <k-space><k-button tone="primary" @click="drawer=true">打开抽屉</k-button>
          <k-dropdown @command="feedback"><k-button>消息示例 <k-icon name="down"/></k-button>
            <template #dropdown><k-dropdown-menu><k-dropdown-item command="toast" icon="check">成功消息</k-dropdown-item><k-dropdown-item command="notification" icon="mail">通知</k-dropdown-item></k-dropdown-menu></template>
          </k-dropdown>
          <k-tooltip text="本页只演示交互，不会发布文章。" aria-label="预览说明"><k-icon name="alert"/></k-tooltip>
        </k-space>
      </k-card>
      <k-card>
        <template #header><k-heading>操作记录</k-heading><a href="/component/timeline">时间线 →</a></template>
        <k-timeline>
          <k-timeline-item v-for="(stage,i) in stages" :key="stage" :tone="i < state.step ? 'success' : i===state.step?'primary':'info'" :hollow="i>state.step" :timestamp="['09:00','09:15',state.time][i]">{{stage}} · {{i < state.step ? '已完成' : i===state.step ? '进行中' : '待处理'}}</k-timeline-item>
        </k-timeline>
        <k-collapse title="查看进度与评分" v-model="state.details"><k-descriptions :column="2"><k-descriptions-item label="进度">{{state.progress[state.page-1]}}%</k-descriptions-item><k-descriptions-item label="评分">{{state.score}} / 5</k-descriptions-item></k-descriptions></k-collapse>
      </k-card>
      <k-card>
        <template #header><k-heading>数据展示</k-heading><a href="/component/progress">进度条 →</a></template>
        <div class="row"><k-statistic :title="'第 '+state.page+' 页整理进度'" :value="state.progress[state.page-1]" suffix="%" animated/><k-switch v-model="state.loading">显示骨架屏</k-switch></div>
        <k-slider v-model="state.progress[state.page-1]" aria-label="调整进度"/>
        <k-skeleton :loading="state.loading" animated><k-space vertical><k-progress v-for="tone in ['primary','success','warning','danger']" :key="tone" :value="state.progress[state.page-1]" :tone="tone" :aria-label="tone"/></k-space></k-skeleton>
        <k-pagination v-model="state.page" :pages="state.progress.length" size="small"/>
      </k-card>
      <k-card>
        <template #header><k-heading>素材目录</k-heading><a href="/component/tree">树形控件 →</a></template>
        <k-tree v-model="state.files" show-checkbox default-expand-all :data="[{id:1,label:'春日相册',children:[{id:2,label:'封面插画'},{id:3,label:'随笔配图'}]},{id:4,label:'历史归档',disabled:true}]"/>
        <k-upload drag multiple :auto-upload="false"><template #tip><small>仅在本页选择文件，不会上传。</small></template></k-upload>
      </k-card>
      <k-card>
        <template #header><k-heading>协作成员</k-heading><a href="/component/transfer">穿梭框 →</a></template>
        <k-transfer v-model="state.editors" filterable :data="members" :titles="['可选','已选']"/>
      </k-card>
      <k-drawer v-model="drawer" title="文章信息">
        <k-descriptions :column="1" border><k-descriptions-item label="标题">{{state.title || '未命名文章'}}</k-descriptions-item><k-descriptions-item label="可见范围">{{state.scope}}</k-descriptions-item><k-descriptions-item label="成员">{{members.filter(m=>state.editors.includes(m.key)).map(m=>m.label).join('、') || '未选择'}}</k-descriptions-item></k-descriptions>
        <template #footer><k-button tone="primary" @click="drawer=false">返回</k-button></template>
      </k-drawer>
    </div>`
}
