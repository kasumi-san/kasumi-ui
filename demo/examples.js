import { reactive, ref } from 'vue'
import { iconNames } from '../src/icons.js'

/** 从标识、标题、模板与可选初始化器生成可运行示例。 */
function example(id, label, name, template, setup, icon = id) {
  const source = template.trimEnd().replace(/^\n/, '')
  // 演示页直接加载未打包模块，从 setup 提取声明供单文件组件复用。
  const body = setup?.toString().split(/\r?\n/).slice(1, -2).map(line => line.slice(4)).join('\n')
  const bindings = ['ref', 'reactive'].filter(name => body?.includes(`${name}(`))
  const script = setup ? `<script setup>\nimport { ${bindings.join(', ')} } from 'vue'\n${body}\n</script>\n\n` : ''
  return { id, label, name, icon, view: { template: source, setup }, code: `${script}<template>\n${source}\n</template>` }
}

const basic = [
  example('button', '按钮', 'Button', `
  <div class="samples">
    <k-space>
      <span>基础按钮</span>
      <k-button>默认按钮</k-button>
      <k-button tone="primary">主要按钮</k-button>
      <k-button tone="success">成功按钮</k-button>
      <k-button tone="warning">警告按钮</k-button>
      <k-button tone="danger">危险按钮</k-button>
      <k-button tone="info">信息按钮</k-button>
    </k-space>
    <k-space>
      <span>朴素按钮</span>
      <k-button plain>默认按钮</k-button>
      <k-button plain tone="primary">主要按钮</k-button>
      <k-button plain tone="success">成功按钮</k-button>
      <k-button plain tone="warning">警告按钮</k-button>
      <k-button plain tone="danger">危险按钮</k-button>
      <k-button plain tone="info">信息按钮</k-button>
    </k-space>
    <k-space>
      <span>图标按钮</span>
      <k-button tone="primary"><k-icon name="search"/>搜索</k-button>
      <k-button tone="success"><k-icon name="plus"/>新增</k-button>
      <k-button tone="warning"><k-icon name="edit"/>编辑</k-button>
      <k-button tone="danger"><k-icon name="trash"/>删除</k-button>
      <k-button tone="info"><k-icon name="download"/>下载</k-button>
      <k-button aria-label="收藏" :tone="liked ? 'danger' : ''" :aria-pressed="liked" @click="liked = !liked"><k-icon name="heart"/></k-button>
    </k-space>
  </div>`, function buttons() {
    const liked = ref(false)
    return { liked }
  }),
  example('color', '色彩', 'Color', `
  <div class="palette">
    <button v-for="item in colors" :key="item.key" :style="{ '--swatch': item.hex }"
      @click="copy(item.hex)" :aria-label="'复制 ' + item.hex">
      <b>{{ item.name }}</b><span>{{ item.hex }}</span><i></i>
    </button>
  </div>`),
  example('border', '边框', 'Border', `
  <div class="tiles">
    <div style="border: 1px solid var(--k-line)">实线边框</div>
    <div style="border: 1px dashed var(--k-info)">虚线边框</div>
    <div style="border: 1px solid var(--k-primary); border-radius: var(--k-radius)">主题圆角</div>
    <div style="box-shadow: 0 4px 18px #33456b24; border-radius: 10px">卡片阴影</div>
  </div>`),
  example('container', '布局容器', 'Container', `
  <k-container vertical class="regions">
    <k-header>Header</k-header>
    <k-container><k-aside>Aside</k-aside><k-main>Main</k-main></k-container>
    <k-footer>Footer</k-footer>
  </k-container>`),
  example('layout', '布局', 'Layout', `
  <k-space vertical class="columns">
    <k-row :gap="8"><k-col :span="8">8</k-col><k-col :span="16">16</k-col></k-row>
    <k-row :gap="8"><k-col v-for="n in 4" :key="n" :span="6" :mobile="12">6</k-col></k-row>
  </k-space>`),
  example('link', '链接', 'Link', `
  <k-space>
    <k-link href="#button">按钮示例</k-link>
    <k-link href="#color" tone="success">主题色彩</k-link>
    <k-link href="#layout" tone="warning">栅格布局</k-link>
    <k-link href="#dialog" tone="danger">对话框</k-link>
  </k-space>`),
  example('text', '文本', 'Text', `
  <k-space>
    <k-text size="large" tone="dark">标题文本</k-text>
    <k-text>常规文本</k-text>
    <k-text tone="primary">强调文本</k-text>
    <k-text tone="info" size="small">辅助文本</k-text>
  </k-space>`),
  example('icon', '图标', 'Icon', `
  <k-space>
    ${iconNames.map(name => `<k-icon name="${name}" title="${name}"/>`).join('\n    ')}
  </k-space>`, null, 'star'),
  example('divider', '分割线', 'Divider', `<k-divider>春日晴空</k-divider>`),
  example('space', '间距', 'Space', `
  <k-space>
    <k-button size="small">小型按钮</k-button>
    <k-button tone="primary">默认尺寸</k-button>
    <k-button size="large" tone="primary" plain>大型按钮</k-button>
    <k-button loading>加载中</k-button>
    <k-button disabled>禁用按钮</k-button>
  </k-space>`)
]

const forms = [
  example('input', '输入框', 'Input', `
  <k-space vertical>
    <k-input v-model="name" placeholder="请输入昵称" aria-label="昵称" />
    <k-textarea v-model="bio" placeholder="写一句自我介绍" aria-label="自我介绍" />
    <k-text>{{ name || '访客' }}：{{ bio || '你好，Kasumi！' }}</k-text>
  </k-space>`, function inputs() {
    const name = ref('')
    const bio = ref('')
    return { name, bio }
  }),
  example('select', '选择器', 'Select', `
  <k-select v-model="value" aria-label="季节" :options="options"/>`, function select() {
    const options = ['春日樱花', '盛夏晴空', '秋日红叶', '冬日初雪'].map((label, value) => ({ label, value }))
    const value = ref(1)
    return { value, options }
  }),
  example('radio', '单选框', 'Radio', `
  <k-space>
    <k-radio v-for="style in ['简约', '精致', '复古']" :key="style" name="style" v-model="picked" :value="style">{{ style }}</k-radio>
  </k-space>`, function radio() {
    const picked = ref('精致')
    return { picked }
  }),
  example('checkbox', '多选框', 'Checkbox', `
  <k-space>
    <k-checkbox v-model="items.star">星星</k-checkbox>
    <k-checkbox v-model="items.cloud">云朵</k-checkbox>
    <k-checkbox disabled>流星</k-checkbox>
  </k-space>`, function checkbox() {
    const items = reactive({ star: true, cloud: false })
    return { items }
  }),
  example('switch', '开关', 'Switch', `
  <k-switch v-model="enabled">{{ enabled ? '已开启' : '已关闭' }}</k-switch>`, function toggle() {
    const enabled = ref(true)
    return { enabled }
  }),
  example('slider', '滑块', 'Slider', `
  <k-space vertical>
    <k-slider v-model="amount" aria-label="进度"/>
    <k-progress :value="amount" tone="success" aria-label="当前进度"/>
    <k-text>{{ amount }}%</k-text>
  </k-space>`, function slide() {
    const amount = ref(65)
    return { amount }
  })
]

const data = [
  example('table', '表格', 'Table', `
  <k-table :columns="columns" :rows="rows">
    <template #status="{ row }"><k-tag :tone="row.tone">{{ row.status }}</k-tag></template>
  </k-table>`, function table() {
    const columns = [{ key: 'name', label: '主题' }, { key: 'type', label: '类型' }, { key: 'status', label: '状态' }]
    const rows = [
      { name: '晴空蓝', type: '默认主题', status: '可用', tone: 'primary' },
      { name: '樱花粉', type: '可选主题', status: '可用', tone: 'success' }
    ]
    return { columns, rows }
  }),
  example('tag', '标签', 'Tag', `
  <k-space><k-tag v-for="tone in ['primary','success','warning','danger','info']" :key="tone" :tone="tone">{{ tone }}</k-tag></k-space>`),
  example('badge', '徽标', 'Badge', `
  <k-space style="gap:32px">
    <k-badge :count="3"><k-avatar>霞</k-avatar></k-badge>
    <k-badge :count="100"><k-button>消息</k-button></k-badge>
  </k-space>`, null, 'radio'),
  example('card', '卡片', 'Card', `
  <k-card title="晴空日记">海风拂过，樱花在蓝天下飘落。</k-card>`),
  example('collapse', '折叠面板', 'Collapse', `
  <k-collapse title="如何切换主题？">点击顶部的蓝色或粉色色块即可切换。</k-collapse>`, null, 'down')
]

const navigation = [
  example('tabs', '标签页', 'Tabs', `
  <k-tabs v-model="tab" :items="items">{{ items[tab].text }}</k-tabs>`, function tabs() {
    const tab = ref(0)
    const items = [{ label: '概览', value: 0, text: '欢迎使用 Kasumi UI' }, { label: '版本', value: 1, text: 'v1.0.0' }]
    return { tab, items }
  }),
  example('pagination', '分页', 'Pagination', `
  <k-pagination v-model="page" :pages="20"/>`, function pages() {
    const page = ref(1)
    return { page }
  }),
  example('breadcrumb', '面包屑', 'Breadcrumb', `
  <k-breadcrumb><k-link href="#button">基础组件</k-link><span>导航</span><span>面包屑</span></k-breadcrumb>`, null, 'link')
]

const feedback = [
  example('alert', '提示', 'Alert', `
  <k-space vertical>
    <k-alert>切换主题后，所有组件将同步更新。</k-alert>
    <k-alert tone="success" closable>设置已保存。</k-alert>
  </k-space>`),
  example('dialog', '对话框', 'Dialog', `
  <k-button tone="primary" @click="open = true">打开对话框</k-button>
  <k-dialog v-model="open" title="保存设置" @confirm="saved = true">是否保存当前设置？</k-dialog>
  <k-text v-if="saved" tone="success"> 已保存</k-text>`, function dialog() {
    const open = ref(false)
    const saved = ref(false)
    return { open, saved }
  }),
  example('tooltip', '文字提示', 'Tooltip', `
  <k-tooltip text="这里是文字提示"><k-button>悬停查看</k-button></k-tooltip>`, null, 'dialog')
]

export const groups = [
  { title: '基础组件', items: basic }, { title: '表单组件', items: forms },
  { title: '数据展示', items: data }, { title: '导航组件', items: navigation },
  { title: '反馈组件', items: feedback }
]
