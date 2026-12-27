import { computed, inject, reactive, ref } from 'vue'
import { iconNames } from '../src/icons.js'
import { toneNames } from '../src/theme.js'
import { KMessage, KMessageBox, KNotification } from '../src/services.js'

/** 从标识、标题、模板、初始化器及可选声明源码生成可运行示例和复制代码。 */
export function example(id, label, name, template, setup, icon = id, declarations) {
  const source = template.trimEnd().replace(/^\n/, '')
  // 演示页直接加载未打包模块，从 setup 提取声明供单文件组件复用。
  const body = declarations ?? setup?.toString().split(/\r?\n/).slice(1, -2).map(line => line.slice(4)).join('\n')
  const bindings = ['ref', 'reactive', 'computed', 'inject'].filter(name => body?.includes(`${name}(`))
  const services = ['KMessage', 'KMessageBox', 'KNotification', 'toneNames'].filter(name => new RegExp(`\\b${name}\\b`).test(source + body))
  const imports = [bindings.length && `import { ${bindings.join(', ')} } from 'vue'`,
    services.length && `import { ${services.join(', ')} } from 'kasumi-ui'`].filter(Boolean).join('\n')
  const script = imports || body ? `<script setup>\n${[imports, body].filter(Boolean).join('\n')}\n</script>\n\n` : ''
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
    <k-space>
      <span>形态与状态</span>
      <k-button round tone="primary">圆角按钮</k-button>
      <k-button circle icon="heart" tone="danger" aria-label="喜欢"/>
      <k-button text tone="primary">文字按钮</k-button>
      <k-button loading>加载中</k-button>
      <k-button disabled>禁用按钮</k-button>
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
  example('frame', '边框容器', 'Frame', `
  <k-row :gap="10">
    <k-col v-for="variant in ['solid','dashed','dotted','double','gradient','pixel','corner','glow','none']" :key="variant" :span="8" :mobile="12">
      <k-frame tone="primary" :variant="variant" background="pale">{{ variant }}</k-frame>
    </k-col>
  </k-row>`, null, 'border'),
  example('buttons', '按钮组', 'ButtonGroup', `
  <k-space>
    <k-button-group><k-button>上一页</k-button><k-button tone="primary">下一页</k-button></k-button-group>
    <k-button-group><k-button v-for="icon in ['edit','star','trash']" :key="icon" :icon="icon" :aria-label="icon"/></k-button-group>
  </k-space>`, null, 'button'),
  example('segmented', '分段控制', 'Segmented', `
  <k-segmented v-model="value" :options="options" block/>
  <k-divider/>当前视图：{{ value }}`, function segmentDemo() {
    const value = ref('周')
    const options = ['日', '周', '月', '年'].map(item => ({ label: item, value: item, disabled: item === '年' }))
    return { value, options }
  }, 'tabs'),
  example('backtop', '回到顶部', 'Backtop', `
  <k-text>向下滚动 380px 后，点击页面右下角的箭头返回顶部。</k-text>
  <k-space vertical style="min-height:100vh;justify-content:space-around;margin-top:16px">
    <div v-for="n in 12" :key="n" class="diary-row">滚动示例 · {{ n }} / 12</div>
  </k-space>
  <k-backtop :visibility-height="380" :bottom="28"/>`, null, 'up'),
  example('container', '布局容器', 'Container', `
  <k-row :gap="8">
    <k-col :span="12" :mobile="24">
      <k-container vertical class="regions">
        <k-header>Header</k-header>
        <k-container><k-aside>Aside</k-aside><k-main>Main</k-main></k-container>
        <k-footer>Footer</k-footer>
      </k-container>
    </k-col>
    <k-col :span="12" :mobile="24">
      <k-container class="regions">
        <k-aside width="32%">Aside</k-aside>
        <k-container vertical><k-header>Header</k-header><k-main>Main</k-main><k-footer>Footer</k-footer></k-container>
      </k-container>
    </k-col>
  </k-row>`),
  example('layout', '布局', 'Layout', `
  <k-space vertical class="columns">
    <k-row :gap="8"><k-col :span="8">8</k-col><k-col :span="16">16</k-col></k-row>
    <k-row :gap="8"><k-col v-for="n in 4" :key="n" :span="6" :mobile="12">6</k-col></k-row>
    <k-row :gap="4" align="center"><k-col :span="4">4</k-col><k-col :span="12">12</k-col><k-col :span="8">8</k-col></k-row>
    <k-text tone="info">响应式栅格 · 调整窗口宽度查看每行列数变化</k-text>
    <k-row class="responsive-row" :gap="8">
      <k-col v-for="n in 12" :key="n" :xs="12" :sm="8" :md="6" :lg="4" :xl="3" :xxl="2">{{ n }}</k-col>
    </k-row>
  </k-space>`),
  example('scrollbar', '滚动条', 'Scrollbar', `
  <k-space vertical :gap="18">
    <k-space>
      <k-text bold>纵向滚动</k-text>
      <k-switch v-model="always" size="small">常显滑块</k-switch>
      <k-switch v-model="showStar" size="small">星芒装饰</k-switch>
      <k-button size="small" @click="list.scrollTo({ top: 0, behavior: 'smooth' })">回到顶部</k-button>
      <k-button size="small" @click="list.setScrollTop(list.wrapRef.scrollHeight)">移至底部</k-button>
      <k-text tone="info" size="small">{{ offset }} px</k-text>
    </k-space>
    <k-scrollbar ref="list" :height="196" :always="always" :show-star="showStar" label="星空日记" @scroll="offset = Math.round($event.scrollTop)">
      <k-space vertical :gap="8">
        <div v-for="(name, index) in diary" :key="name" class="diary-row">
          <k-icon :name="index % 2 ? 'moon' : 'star'" :size="16"/>
          <b>{{ String(index + 1).padStart(2, '0') }}</b>{{ name }}
        </div>
      </k-space>
    </k-scrollbar>
    <k-text bold>横向滚动</k-text>
    <k-scrollbar always horizontal-wheel :show-star="showStar" :size="12" label="主题画廊">
      <div class="scroll-gallery" style="display:flex; width:max-content; gap:12px">
        <template v-for="round in 2" :key="round">
          <img v-for="color in ['blue','pink','orange','green']" :key="color" :src="'/demo/sakura-cel-' + color + '.webp'" :alt="color"/>
        </template>
      </div>
    </k-scrollbar>
    <k-space>
      <k-text bold>动态内容</k-text>
      <k-button size="small" :disabled="rows <= 1" @click="rows--">减少</k-button>
      <k-button size="small" tone="primary" @click="rows++">增加</k-button>
    </k-space>
    <k-scrollbar :max-height="120" :show-star="showStar" tone="success" always label="动态列表">
      <div v-for="n in rows" :key="n" class="diary-row">第 {{ n }} 条记录</div>
    </k-scrollbar>
  </k-space>`, function scrollbarDemo() {
    const list = ref(null)
    const always = ref(true)
    const showStar = ref(true)
    const offset = ref(0)
    const rows = ref(5)
    const diary = ['初遇晴空', '月下花园', '流星来信', '海边的风', '盛夏回响', '星夜列车', '晚霞小径', '樱花物语', '云端漫步', '银河彼岸']
    return { list, always, showStar, offset, rows, diary }
  }, 'slider'),
  example('link', '链接', 'Link', `
  <k-space>
    <k-link href="/component/button">按钮示例</k-link>
    <k-link href="/component/color" tone="success">主题色彩</k-link>
    <k-link href="/component/layout" tone="warning">栅格布局</k-link>
    <k-link href="/component/dialog" tone="danger">对话框</k-link>
    <k-link icon="link" href="/component/select" underline="always">带图标链接</k-link>
    <k-link disabled href="/component/input">禁用链接</k-link>
  </k-space>`),
  example('text', '文本', 'Text', `
  <k-space>
    <k-text size="large" tone="dark">标题文本</k-text>
    <k-text>常规文本</k-text>
    <k-text tone="primary">强调文本</k-text>
    <k-text tone="info" size="small">辅助文本</k-text>
    <k-text bold>加粗文本</k-text><k-text italic>斜体文本</k-text>
    <k-text truncate style="width: 110px">超出限定宽度的内容自动截断</k-text>
  </k-space>`),
  example('icon', '图标', 'Icon', `
  <k-space>
    <k-icon name="heart" animation="pulse" :size="26" color="var(--k-danger)" :stroke-width="2.5"/>
    <k-icon name="star" animation="spin" :duration="4500" color="var(--k-warning)"/>
    <k-icon name="rocket" animation="float" color="var(--k-primary)"/>
    ${iconNames.map(name => `<k-icon name="${name}" title="${name}"/>`).join('\n    ')}
  </k-space>`, null, 'star'),
  example('divider', '分割线', 'Divider', `
  <k-divider>居中标题</k-divider>
  <k-divider dashed position="left" tone="primary">左侧虚线</k-divider>
  <k-space>资料<k-divider vertical/>偏好<k-divider vertical/>安全</k-space>`),
  example('watermark', '水印', 'Watermark', `
  <div style="display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr)">
    <k-space>
      <k-segmented v-model="mode" :options="modes"/>
      <k-input v-if="mode !== '图片'" v-model="text" aria-label="水印内容" placeholder="输入水印文字" style="width: 160px"/>
      <k-text>旋转 {{ angle }}°</k-text>
      <k-slider v-model="angle" :min="-90" :max="90" aria-label="水印角度" style="width: 140px"/>
    </k-space>
    <k-watermark :content="mode === '多行' ? [text, '仅供内部预览'] : text"
      :image="mode === '图片' ? '/src/assets/flower.svg' : ''"
      :width="mode === '图片' ? 28 : undefined" :height="mode === '图片' ? 28 : undefined"
      :rotate="angle" :gap="[68, 42]" :font="{ color: 'rgba(108, 133, 172, .38)', fontWeight: 600 }">
      <k-card title="设计稿预览">
        <div style="min-height: 220px; display: grid; place-content: center; text-align: center; gap: 16px">
          <strong>Kasumi UI · 组件设计规范</strong>
          <k-button plain tone="primary" @click="liked = !liked">{{ liked ? '已收藏' : '收藏设计稿' }}</k-button>
        </div>
      </k-card>
    </k-watermark>
  </div>`, function watermarkDemo() {
    const modes = ['单行', '多行', '图片'].map(value => ({ label: value, value }))
    const mode = ref('单行')
    const text = ref('Kasumi UI')
    const angle = ref(-22)
    const liked = ref(false)
    return { modes, mode, text, angle, liked }
  }, 'text'),
  example('space', '间距', 'Space', `
  <k-space>
    <k-button size="small">小型按钮</k-button>
    <k-button tone="primary">默认尺寸</k-button>
    <k-button size="large" tone="primary" plain>大型按钮</k-button>
  </k-space>
  <k-divider/>
  <k-space :gap="24" justify="center"><k-tag>水平</k-tag><k-tag>间隔 24px</k-tag></k-space>`)
]

const forms = [
  example('date', '日期选择', 'DatePicker', `
  <k-space>
    <k-date-picker v-model="date" clearable/>
    <k-date-picker v-model="weekday" :disabled-date="d => [0, 6].includes(d.getDay())" placeholder="仅工作日"/>
    <k-date-picker disabled placeholder="不可选"/>
  </k-space>`, function dates() {
    const date = ref('')
    const weekday = ref('')
    return { date, weekday }
  }, 'table'),
  example('time', '时间选择', 'TimePicker', `
  <k-space><k-time-picker v-model="time" clearable :step="5"/><k-time-picker v-model="precise" seconds/></k-space>`, function times() {
    const time = ref('09:30')
    const precise = ref('12:00:00')
    return { time, precise }
  }, 'radio'),
  example('colorpicker', '颜色选择', 'ColorPicker', `
  <k-space><k-color-picker v-model="color" clearable/><k-icon name="heart" :color="color" :size="28"/></k-space>`, function colorsDemo() {
    const color = ref('#397afa')
    return { color }
  }, 'color'),
  example('rate', '评分', 'Rate', `
  <k-space vertical><k-rate v-model="value" clearable show-score/><k-rate :model-value="value" icon="heart" disabled/></k-space>`, function rateDemo() {
    const value = ref(3)
    return { value }
  }, 'star'),
  example('upload', '上传', 'Upload', `
  <k-upload drag multiple accept="image/*" :limit="3" :max-size="5242880" :auto-upload="false"
    @error="error => status = error.message" @exceed="status = '最多 3 张图片'" @change="files => status = '已选择 ' + files.length + ' 张图片'">
    选择图片<template #tip><k-text tone="info">本地选择演示 · 最多 3 张，每张 5MB · {{ status }}</k-text></template>
  </k-upload>`, function uploadDemo() {
    const status = ref('尚未选择')
    return { status }
  }, 'download'),
  example('transfer', '穿梭框', 'Transfer', `
  <k-transfer v-model="selected" :data="data" filterable :titles="['全部花卉','我的花园']"/>`, function transferDemo() {
    const selected = ref([1, 3])
    const data = ['樱花','绣球','百合','玫瑰','雏菊','风铃草','桃花'].map((label, key) => ({ label, key, disabled: key === 4 }))
    return { selected, data }
  }, 'arrow'),
  example('form', '表单', 'Form', `
  <k-form :model="model" :rules="rules" label-width="68px" @submit="result = '校验通过'" @invalid="result = ''">
    <k-form-item label="昵称" prop="name" for="nickname">
      <k-input id="nickname" v-model="model.name" clearable placeholder="请输入昵称"><template #prefix>@</template></k-input>
    </k-form-item>
    <k-form-item label="密码" prop="password" for="demo-password">
      <k-input id="demo-password" v-model="model.password" show-password placeholder="至少 6 位" autocomplete="new-password"/>
    </k-form-item>
    <k-form-item label="季节" prop="season" required>
      <k-select v-model="model.season" clearable><k-option label="春日" value="spring"/><k-option label="盛夏" value="summer"/></k-select>
    </k-form-item>
    <k-space><k-button type="submit" tone="primary">提交</k-button><k-button type="reset" @click="result = ''">重置</k-button>{{ result }}</k-space>
  </k-form>`, function formDemo() {
    const model = reactive({ name: '', password: '', season: null })
    const result = ref('')
    const rules = { name: { required: true, message: '请输入昵称' }, password: { required: true, min: 6, message: '请输入至少 6 位密码' } }
    return { model, result, rules }
  }, 'edit'),
  example('input', '输入框', 'Input', `
  <k-space vertical>
    <k-input v-model="name" placeholder="请输入昵称" aria-label="昵称" clearable prefix-icon="edit" />
    <k-input size="small" placeholder="小型输入框" suffix-icon="search" aria-label="小型输入框"/>
    <k-input disabled placeholder="禁用状态" aria-label="禁用状态"/>
    <k-textarea v-model="bio" placeholder="写一句自我介绍" aria-label="自我介绍" rows="3" maxlength="80" show-count clearable/>
    <k-text>{{ name || '访客' }}：{{ bio || '你好，Kasumi！' }}</k-text>
  </k-space>`, function inputs() {
    const name = ref('')
    const bio = ref('')
    return { name, bio }
  }),
  example('number', '数字输入框', 'InputNumber', `
  <k-space>
    <k-input-number v-model="count" :min="1" :max="10" aria-label="数量"/>
    <k-input-number v-model="price" :step="0.25" :precision="2" :min="0" aria-label="价格"/>
    <k-input-number :model-value="5" size="small" disabled aria-label="禁用"/>
  </k-space>`, function numbers() {
    const count = ref(2)
    const price = ref(1.25)
    return { count, price }
  }, 'plus'),
  example('select', '选择器', 'Select', `
  <div class="select-grid">
    <div><small>基础单选</small><k-select v-model="value" aria-label="季节" :options="options"/></div>
    <div><small>可搜索 · 可清空</small>
      <k-select v-model="search" filterable clearable placeholder="搜索季节" :options="options">
        <template #option="{ item }"><span><k-icon :name="item.icon"/> {{ item.label }}</span></template>
      </k-select>
    </div>
    <div><small>禁用状态</small><k-select disabled :model-value="2" :options="options"/></div>
    <div><small>多选 · 最多 2 项</small>
      <k-select v-model="many" multiple clearable :multiple-limit="2" :options="options" placeholder="选择喜爱的季节"/>
    </div>
    <div><small>小尺寸</small><k-select v-model="small" size="small" :options="options"/></div>
    <div><small>大尺寸</small><k-select v-model="large" size="large" :options="options"/></div>
  </div>`, function select() {
    const options = [
      { label: '春日樱花', value: 0, icon: 'heart' },
      { label: '盛夏晴空', value: 1, icon: 'sun' },
      { label: '秋日红叶', value: 2, icon: 'star' },
      { label: '冬日初雪', value: 3, icon: 'moon', disabled: true }
    ]
    const value = ref(1)
    const search = ref(null)
    const many = ref([0, 2])
    const small = ref(0)
    const large = ref(null)
    return { value, options, search, many, small, large }
  }),
  example('radio', '单选框', 'Radio', `
  <div class="variants">
    <div><small>基础单选</small><k-radio-group v-model="picked" :options="options"/></div>
    <div><small>带边框</small><k-radio-group v-model="framed" border :options="options"/></div>
    <div><small>按钮样式</small><k-radio-group v-model="mode" button size="small" :options="options"/></div>
    <div><small>插槽选项</small><k-radio-group v-model="mode">
      <k-radio-button v-for="item in options" :key="item.value" :value="item.value" :disabled="item.disabled">{{ item.label }}</k-radio-button>
    </k-radio-group></div>
    <div><small>尺寸对比</small><k-space>
      <k-radio v-for="size in ['small', 'default', 'large']" :key="size" :size="size" name="sizes" v-model="scale" :value="size">{{ size }}</k-radio>
    </k-space></div>
  </div>`, function radio() {
    const options = ['简约', '精致', '复古', '禁用'].map((label, value) => ({ label, value, disabled: value === 3 }))
    const picked = ref(1)
    const framed = ref(0)
    const mode = ref(2)
    const scale = ref('default')
    return { options, picked, framed, mode, scale }
  }),
  example('checkbox', '多选框', 'Checkbox', `
  <div class="variants">
    <div><small>全选与半选</small><k-space>
      <k-checkbox :model-value="picked.length === 3" :indeterminate="picked.length > 0 && picked.length < 3"
        @update:model-value="picked = $event ? [0, 1, 2] : []">全选</k-checkbox>
      <k-checkbox-group v-model="picked" :options="options"/><k-checkbox disabled>禁用</k-checkbox>
    </k-space></div>
    <div><small>限选 1–2 项</small><k-checkbox-group v-model="limited" border :options="options" :min="1" :max="2"/></div>
    <div><small>按钮样式</small><k-checkbox-group v-model="styles" button tone="success" :options="options"/></div>
  </div>`, function checkbox() {
    const options = ['星星', '云朵', '流星'].map((label, value) => ({ label, value }))
    const picked = ref([0])
    const limited = ref([1, 2])
    const styles = ref([0, 2])
    return { options, picked, limited, styles }
  }),
  example('switch', '开关', 'Switch', `
  <k-space :gap="22">
    <k-switch v-model="enabled.main" active-text="已开启" inactive-text="已关闭"/>
    <k-switch v-model="enabled.sync" tone="success" size="small">自动同步</k-switch>
    <k-switch v-model="enabled.push" tone="warning" size="large">通知</k-switch>
    <k-switch disabled>禁用</k-switch><k-switch :model-value="true" loading>加载中</k-switch>
  </k-space>`, function toggle() {
    const enabled = reactive({ main: true, sync: true, push: false })
    return { enabled }
  }),
  example('slider', '滑块', 'Slider', `
  <k-space vertical>
    <k-text>连续滑动 · {{ amount }}%</k-text><k-slider v-model="amount" aria-label="进度"/>
    <k-text>步长 10 · {{ stepped }}</k-text><k-slider v-model="stepped" :step="10" tone="success" aria-label="分段"/>
    <k-slider :model-value="30" disabled aria-label="禁用"/>
  </k-space>`, function slide() {
    const amount = ref(65)
    const stepped = ref(40)
    return { amount, stepped }
  })
]

const data = [
  example('tree', '树形控件', 'Tree', `
  <k-space vertical>
    <k-input v-model="filter" placeholder="搜索节点" prefix-icon="search" clearable/>
    <k-tree v-model="keys" :data="data" :filter="filter" show-checkbox default-expand-all/>
    <k-text tone="info">已选键：{{ keys.join('、') || '无' }}</k-text>
  </k-space>`, function treeDemo() {
    const filter = ref('')
    const keys = ref([2])
    const data = [
      { id: 1, label: '基础组件', children: [{ id: 2, label: '按钮' }, { id: 3, label: '标签' }] },
      { id: 4, label: '表单组件', children: [{ id: 5, label: '输入框' }, { id: 6, label: '选择器' }, { id: 7, label: '禁用项', disabled: true }] }
    ]
    return { keys, data, filter }
  }, 'menu'),
  example('table', '表格', 'Table', `
  <k-space vertical>
  <k-space>
    <k-switch v-model="style.stripe">斑马纹</k-switch><k-switch v-model="style.border">边框</k-switch>
    <k-switch v-model="style.small">紧凑</k-switch><k-switch v-model="style.empty">空数据</k-switch>
  </k-space>
  <k-text>已选择 {{ selected.length }} 项</k-text>
  <k-table v-model:selection="selected" :rows="style.empty ? [] : rows" :stripe="style.stripe" :border="style.border" :size="style.small ? 'small' : ''">
    <k-table-column type="selection" :width="50"/>
    <k-table-column prop="name" label="主题" sortable/>
    <k-table-column prop="type" label="类型"/>
    <k-table-column prop="status" label="状态"><template #default="{ row }"><k-tag :tone="row.tone">{{ row.status }}</k-tag></template></k-table-column>
  </k-table></k-space>`, function table() {
    const style = reactive({ stripe: true, border: false, small: false, empty: false })
    const selected = ref([])
    const rows = [
      { name: '晴空蓝', type: '默认主题', status: '可用', tone: 'primary' },
      { name: '樱花粉', type: '可选主题', status: '可用', tone: 'success' },
      { name: '蜜柑橙', type: '可选主题', status: '可用', tone: 'success' },
      { name: '薄荷绿', type: '可选主题', status: '可用', tone: 'success' }
    ]
    return { selected, rows, style }
  }),
  example('tag', '标签', 'Tag', `
  <k-space vertical>
    <k-space v-for="effect in ['light','solid','plain']" :key="effect">
      <k-tag v-for="tone in tones" :key="tone" :tone="tone" :effect="effect" :round="effect === 'plain'">{{ tone }}</k-tag>
    </k-space>
    <k-space>
      <transition-group name="k-tag">
        <k-tag v-for="name in tags" :key="name" closable tone="primary" @close="tags = tags.filter(t => t !== name)">{{ name }}</k-tag>
      </transition-group>
      <k-button size="small" @click="tags = ['樱花', '晴空', '星辰']">重置</k-button>
    </k-space>
  </k-space>`, function tagsDemo() {
    const tones = toneNames
    const tags = ref(['樱花', '晴空', '星辰'])
    return { tones, tags }
  }),
  example('avatar', '头像', 'Avatar', `
  <k-space>
    <k-avatar size="small">霞</k-avatar><k-avatar tone="success">空</k-avatar>
    <k-avatar size="large" square tone="warning"><k-icon name="star"/></k-avatar>
  </k-space>`, null, 'radio'),
  example('badge', '徽标', 'Badge', `
  <k-space style="gap:32px">
    <k-badge :count="3"><k-avatar>霞</k-avatar></k-badge>
    <k-badge :count="100"><k-button>消息</k-button></k-badge>
    <k-badge :count="25" :max="10" tone="primary"><k-button>评论</k-button></k-badge>
    <k-badge dot tone="success"><k-icon name="heart"/></k-badge>
  </k-space>`, null, 'radio'),
  example('card', '卡片', 'Card', `
  <k-row :gap="8">
    <k-col v-for="shadow in ['never','hover','always']" :key="shadow" :span="8" :mobile="24">
      <k-card title="晴空日记" :shadow="shadow" :padding="16">
        海风拂过，樱花在蓝天下飘落。<template #footer>阴影 · {{ shadow }}</template>
      </k-card>
    </k-col>
  </k-row>`),
  example('progress', '进度条', 'Progress', `
  <k-space vertical>
    <k-space><k-progress type="circle" :value="percent" show-text/><k-input-number v-model="percent" :min="0" :max="100" :step="10"/></k-space>
    <k-progress :value="percent" show-text striped/>
    <k-progress v-for="(tone,i) in ['primary','success','warning','danger']" :key="tone"
      :value="90 - i * 15" :height="6 + i * 2" :tone="tone" :aria-label="tone"/>
  </k-space>`, function progress() {
    const percent = ref(60)
    return { percent }
  }, 'slider'),
  example('skeleton', '骨架屏', 'Skeleton', `
  <k-space vertical>
    <k-switch v-model="loading">加载状态</k-switch>
    <k-skeleton :loading="loading" animated :rows="3">内容已加载完成。</k-skeleton>
  </k-space>`, function skeleton() {
    const loading = ref(true)
    return { loading }
  }, 'menu'),
  example('collapse', '折叠面板', 'Collapse', `
  <k-collapse name="faq" title="如何切换主题？">
    <k-space vertical :gap="8">
      <k-text>点击顶部色块，或在「主题配置」中选择主题。切换后会自动保存。</k-text>
      <k-space><k-tag v-for="name in ['晴空蓝', '樱花粉', '蜜柑橙', '薄荷绿']" :key="name" tone="primary">{{ name }}</k-tag></k-space>
    </k-space>
  </k-collapse>
  <k-collapse name="faq" title="如何搜索组件？">
    按 Ctrl 或 ⌘ + K 打开搜索。输入中文名称或组件名，按回车定位到对应示例。
  </k-collapse>
  <k-collapse disabled title="禁用状态"/>
  <k-collapse v-model="active" accordion>
    <k-collapse-item name="a" title="受控手风琴 A">点击 B 可切换。</k-collapse-item>
    <k-collapse-item name="b" title="受控手风琴 B">点击 A 可切换。</k-collapse-item>
  </k-collapse>`, function collapseDemo() {
    const active = ref('a')
    return { active }
  }, 'down'),
  example('empty', '空状态', 'Empty', `
  <k-empty description="还没有收藏"><k-link href="/component/button">浏览组件</k-link></k-empty>`, null, 'card'),
  example('result', '结果页', 'Result', `
  <k-row :gap="8">
    <k-col :span="12" :mobile="24"><k-result title="提交成功" description="内容已保存"/></k-col>
    <k-col :span="12" :mobile="24"><k-result title="提交失败" description="请稍后再试" icon="alert" tone="danger"/></k-col>
  </k-row>`, null, 'check'),
  example('statistic', '数值统计', 'Statistic', `
  <k-space :gap="28">
    <k-statistic title="访问量" :value="count" animated suffix=" 次"/>
    <k-statistic title="增长率" :value="count / 1000" :precision="2" animated suffix="%"/>
    <k-button @click="count += 125">增加访问</k-button>
  </k-space>`, function statisticDemo() {
    const count = ref(12450)
    return { count }
  }, 'plus'),
  example('timeline', '时间线', 'Timeline', `
  <k-timeline>
    <k-timeline-item timestamp="09:00" tone="success">创建项目</k-timeline-item>
    <k-timeline-item timestamp="10:30">完成设计</k-timeline-item>
    <k-timeline-item timestamp="14:00" hollow>等待发布</k-timeline-item>
  </k-timeline>`, null, 'radio'),
  example('descriptions', '描述列表', 'Descriptions', `
  <k-descriptions title="项目资料" :column="2" border>
    <k-descriptions-item label="名称">Kasumi UI</k-descriptions-item>
    <k-descriptions-item label="框架">Vue 3</k-descriptions-item>
    <k-descriptions-item label="颜色" :span="2">晴空蓝、樱花粉、蜜柑橙、薄荷绿</k-descriptions-item>
  </k-descriptions>`, null, 'table'),
  example('carousel', '走马灯', 'Carousel', `
  <k-space vertical>
    <k-space><k-switch v-model="auto">自动播放</k-switch><k-segmented v-model="effect" :options="['slide','fade']"/></k-space>
    <k-carousel v-model="index" :effect="effect" :autoplay="auto" height="190px">
      <k-carousel-item v-for="color in colors" :key="color"><img :src="'/demo/sakura-cel-' + color + '.webp'" :alt="color"/></k-carousel-item>
    </k-carousel>
  </k-space>`, function carouselDemo() {
    const colors = ['blue', 'pink', 'orange', 'green']
    const auto = ref(false)
    const effect = ref('slide')
    const index = ref(0)
    return { colors, auto, effect, index }
  }, 'layout'),
  example('image', '图片预览', 'Image', `
  <k-row :gap="8">
    <k-col v-for="src in sources" :key="src" :span="12" :mobile="24">
      <k-image lazy :src="src" :preview-src-list="sources" alt="点击预览主题插画"/>
    </k-col>
  </k-row>`, function imagesDemo() {
    const sources = ['/demo/sakura-cel-blue.webp', '/demo/sakura-cel-pink.webp']
    return { sources }
  }, 'card')
]

const navigation = [
  example('menu', '导航菜单', 'Menu', `
  <div class="menu-samples">
    <k-menu v-model="active" aria-label="分类菜单">
      <k-menu-item-group title="基础组件">
        <k-menu-item index="button" icon="button" description="Button">按钮</k-menu-item>
        <k-menu-item index="color" icon="color" description="Color">色彩</k-menu-item>
        <k-menu-item index="layout" icon="layout" description="Layout">布局</k-menu-item>
      </k-menu-item-group>
      <k-menu-item-group title="表单组件">
        <k-menu-item index="input" icon="input" description="Input">输入框</k-menu-item>
        <k-menu-item index="select" icon="select" description="Select">选择器</k-menu-item>
        <k-menu-item index="switch" icon="switch" description="Switch">开关</k-menu-item>
      </k-menu-item-group>
    </k-menu>
    <k-menu v-model="nested" :default-openeds="['system','access']" unique-opened aria-label="多级菜单">
      <k-menu-item-group title="工作空间">
        <k-menu-item index="overview" icon="grid" description="Overview">概览</k-menu-item>
        <k-sub-menu index="system" title="系统管理" icon="sliders">
          <k-menu-item index="settings" icon="edit">基本设置</k-menu-item>
          <k-sub-menu index="access" title="权限管理" icon="checkbox">
            <k-menu-item index="users" icon="menu">用户列表</k-menu-item>
            <k-menu-item index="roles" icon="tag">角色管理</k-menu-item>
          </k-sub-menu>
        </k-sub-menu>
      </k-menu-item-group>
      <k-menu-item-group title="帮助中心">
        <k-menu-item index="guide" icon="book" description="Guide">开发指南</k-menu-item>
        <k-menu-item index="support" icon="dialog" disabled>在线支持</k-menu-item>
      </k-menu-item-group>
    </k-menu>
  </div>
  <k-divider position="left">横向菜单</k-divider>
    <k-menu v-model="horizontal" mode="horizontal" aria-label="横向菜单">
      <k-menu-item index="home" icon="grid">概览</k-menu-item>
      <k-sub-menu index="components" title="组件" icon="layout">
        <k-menu-item index="buttons" icon="button">按钮</k-menu-item>
        <k-sub-menu index="fields" title="表单组件" icon="input">
          <k-menu-item index="select">选择器</k-menu-item>
          <k-menu-item index="switch">开关</k-menu-item>
        </k-sub-menu>
      </k-sub-menu>
      <k-sub-menu index="guide" title="指南" icon="book">
        <k-menu-item index="start">快速开始</k-menu-item>
        <k-menu-item index="theme">主题配置</k-menu-item>
      </k-sub-menu>
      <k-menu-item index="other" disabled>禁用</k-menu-item>
    </k-menu>
  `, function menuDemo() {
    const active = ref('button')
    const nested = ref('users')
    const horizontal = ref('home')
    return { active, nested, horizontal }
  }),
  example('dropdown', '下拉菜单', 'Dropdown', `
  <k-space>
    <k-dropdown @command="command = $event">
      <k-button tone="primary">更多操作 <k-icon name="down"/></k-button>
      <template #dropdown><k-dropdown-menu>
        <k-dropdown-item command="编辑" icon="edit">编辑</k-dropdown-item>
        <k-dropdown-item command="收藏" icon="star">收藏</k-dropdown-item>
        <k-dropdown-item disabled divided command="删除" icon="trash">删除</k-dropdown-item>
      </k-dropdown-menu></template>
    </k-dropdown>
    当前操作：{{ command }}
  </k-space>`, function dropdownDemo() {
    const command = ref('无')
    return { command }
  }, 'down'),
  example('steps', '步骤条', 'Steps', `
  <k-space vertical>
    <k-steps :active="step" @change="step = $event">
      <k-step title="资料" description="填写信息"/><k-step title="确认" description="核对内容"/><k-step title="完成" description="提交结果"/>
    </k-steps>
    <k-space><k-button :disabled="!step" @click="step--">上一步</k-button><k-button tone="primary" @click="step = (step + 1) % 4">{{ step === 3 ? '重置' : '下一步' }}</k-button></k-space>
  </k-space>`, function stepDemo() {
    const step = ref(1)
    return { step }
  }, 'arrow'),
  example('tabs', '标签页', 'Tabs', `
  <k-space vertical :gap="26">
    <k-tabs v-model="tab.line" :items="items">{{ items[tab.line].text }}</k-tabs>
    <k-tabs v-model="tab.card" type="card" :items="items">
      <template #label="{ item }"><k-icon :name="item.symbol" :size="16"/>{{ item.label }}</template>
      {{ items[tab.card].text }}
    </k-tabs>
    <k-tabs v-model="tab.segment" type="segment" size="small" stretch :items="items">{{ items[tab.segment].text }}</k-tabs>
    <k-tabs v-model="tab.vertical" vertical :items="items">{{ items[tab.vertical].text }}</k-tabs>
    <k-tabs v-model="active" addable closable @tab-add="active = ++serial; pages.push(active)" @tab-remove="pages = pages.filter(p => p !== $event)">
      <k-tab-pane v-for="p in pages" :key="p" :name="p" :label="'页面 ' + p">第 {{ p }} 页</k-tab-pane>
    </k-tabs>
  </k-space>`, function tabs() {
    const pages = ref([1, 2])
    const active = ref(1)
    const serial = ref(2)
    const tab = reactive({ line: 0, card: 1, segment: 2, vertical: 0 })
    const items = [
      { label: '概览', value: 0, text: '欢迎使用 Kasumi UI', symbol: 'grid' },
      { label: '版本', value: 1, text: 'v1.0.0', symbol: 'tag' },
      { label: '主题', value: 2, text: '晴空蓝、樱花粉、蜜柑橙、薄荷绿', symbol: 'color' },
      { label: '禁用', value: 3, disabled: true, symbol: 'alert' }
    ]
    return { tab, items, pages, active, serial }
  }),
  example('pagination', '分页', 'Pagination', `
  <k-space vertical>
    <k-pagination v-model="page" :pages="20"/>
    <k-pagination v-model="page" :pages="20" size="small" simple/>
    <k-pagination :pages="4" disabled/>
  </k-space>`, function pages() {
    const page = ref(1)
    return { page }
  }),
  example('breadcrumb', '面包屑', 'Breadcrumb', `
  <k-space vertical>
    <k-breadcrumb><k-link href="/component/button">基础组件</k-link><span>导航</span><span>面包屑</span></k-breadcrumb>
    <k-breadcrumb separator="›"><k-breadcrumb-item href="/component/select">表单组件</k-breadcrumb-item><k-breadcrumb-item>选择器</k-breadcrumb-item></k-breadcrumb>
  </k-space>`, null, 'link')
]

const feedback = [
  example('message', '消息提示', 'Message', `
  <k-space>
    <k-button v-for="tone in ['info','success','warning','danger']" :key="tone" :tone="tone" plain
      @click="KMessage[tone]('这是一条 ' + tone + ' 消息')">{{ tone }}</k-button>
    <k-button @click="KMessage.closeAll()">全部关闭</k-button>
  </k-space>`, function messages() {
    return { KMessage }
  }, 'alert'),
  example('notification', '通知', 'Notification', `
  <k-space>
    <k-button v-for="position in ['top-left','top-right','bottom-left','bottom-right']" :key="position"
      @click="KNotification.success({ title: '同步完成', message: '已保存所有更改', position })">{{ position }}</k-button>
  </k-space>`, function notifications() {
    return { KNotification }
  }, 'dialog'),
  example('messagebox', '消息框', 'MessageBox', `
  <k-space>
    <k-button @click="KMessageBox.alert('操作已经完成').catch(() => {})">提示</k-button>
    <k-button @click="KMessageBox.confirm('是否保存？').then(() => KMessage.success('已保存')).catch(() => {})">确认</k-button>
    <k-button @click="KMessageBox.prompt('请输入昵称').then(result => KMessage(result.value)).catch(() => {})">输入</k-button>
  </k-space>`, function boxes() {
    return { KMessageBox, KMessage }
  }, 'dialog'),
  example('drawer', '抽屉', 'Drawer', `
  <k-space>
    <k-button v-for="side in ['left','right','top','bottom']" :key="side" @click="direction = side; open = true">{{ side }}</k-button>
    <k-drawer v-model="open" title="偏好设置" :direction="direction" size="320px">
      <k-switch v-model="enabled">开启通知</k-switch>
    </k-drawer>
  </k-space>`, function drawer() {
    const open = ref(false)
    const direction = ref('right')
    const enabled = ref(true)
    return { open, direction, enabled }
  }, 'layout'),
  example('popover', '弹出框', 'Popover', `
  <k-space>
    <k-popover title="个人设置" width="220px">
      <template #reference><k-button>点击展开</k-button></template>
      <k-switch v-model="enabled">消息提醒</k-switch>
    </k-popover>
    <k-popover placement="top" trigger="hover"><template #reference><k-button>悬停查看</k-button></template>春日樱花</k-popover>
  </k-space>`, function popover() {
    const enabled = ref(true)
    return { enabled }
  }, 'dialog'),
  example('popconfirm', '气泡确认', 'Popconfirm', `
  <k-popconfirm title="确定删除此项？" @confirm="KMessage.success('已确认删除')">
    <k-button tone="danger" plain>删除</k-button>
  </k-popconfirm>`, function confirm() {
    return { KMessage }
  }, 'alert'),
  example('loading', '加载', 'Loading', `
  <k-space vertical :gap="20">
    <k-row :gap="8">
      <k-col :span="12"><k-loading text="默认圆环" style="height: 116px"/></k-col>
      <k-col :span="12"><k-loading mode="flower" :size="42" text="旋转花朵" style="height: 116px"/></k-col>
    </k-row>
    <k-space>
    <k-switch v-model="busy">区域加载</k-switch>
      <k-button @click="fullscreen = true; start()">全屏加载 1 秒</k-button>
      <k-loading v-if="fullscreen" fullscreen :mode="mode"/>
      <k-radio-group v-model="mode" button size="small" :options="modes"/>
    </k-space>
    <k-loading :loading="busy" :mode="mode" :size="40" text="正在加载…">
      <k-card title="晴空日记" shadow="never">
        <k-input v-model="note" placeholder="关闭加载后可编辑" aria-label="日记内容"/>
      </k-card>
    </k-loading>
    <div v-loading="busy" style="padding:20px">v-loading 指令示例</div>
  </k-space>`, function loading() {
    const fullscreen = ref(false)
    const start = () => setTimeout(() => { fullscreen.value = false }, 1000)
    const busy = ref(true)
    const mode = ref('flower')
    const note = ref('海风拂过，樱花在蓝天下飘落。')
    const modes = [{ label: '圆环', value: 'spinner' }, { label: '花朵', value: 'flower' }]
    return { busy, mode, note, modes, fullscreen, start }
  }, 'radio'),
  example('alert', '提示', 'Alert', `
  <k-space vertical>
    <k-alert>切换主题后，所有组件将同步更新。</k-alert>
    <k-alert tone="success" closable icon="check">设置已保存。</k-alert>
    <k-alert tone="warning" icon="alert" title="未保存的更改">离开前请先保存。</k-alert>
    <k-alert tone="danger" solid icon="close">网络连接失败。</k-alert>
  </k-space>`),
  example('dialog', '对话框', 'Dialog', `
  <k-space>
    <k-button tone="primary" @click="open = true">打开对话框</k-button>
    <k-button @click="custom = true">自定义页脚</k-button>
    <k-text v-if="saved" tone="success">已保存</k-text>
  </k-space>
  <k-dialog v-model="open" draggable title="保存设置" confirm-text="保存" @confirm="saved = true">可拖动标题栏。是否保存当前设置？</k-dialog>
  <k-dialog v-model="custom" title="自定义对话框" width="500px" :show-close="false">
    可以使用插槽替换操作按钮。<template #footer="{ close }"><k-button tone="primary" @click="close">我知道了</k-button></template>
  </k-dialog>`, function dialog() {
    const open = ref(false)
    const custom = ref(false)
    const saved = ref(false)
    return { open, custom, saved }
  }),
  example('tooltip', '文字提示', 'Tooltip', `
  <k-space>
    <k-tooltip text="这里是文字提示"><k-button>上方提示</k-button></k-tooltip>
    <k-tooltip text="浅色气泡" light placement="bottom"><k-button>下方提示</k-button></k-tooltip>
    <k-tooltip disabled text="不可用"><k-button disabled>禁用提示</k-button></k-tooltip>
  </k-space>`, null, 'dialog')
]

const novel = [
  example('novel-dialog', '剧情对话框', 'NovelDialog', `
  <k-space>
    <k-button tone="primary" @click="page = 0; open = true">全屏体验</k-button>
    <k-switch v-model="showPortrait">显示立绘</k-switch>
    <k-switch v-model="flipPortrait" :disabled="!showPortrait">左右翻转</k-switch>
    <k-select v-model="character" :options="characters" :disabled="!showPortrait" aria-label="选择立绘" style="width:140px"/>
    <k-segmented v-model="position" :options="positions" :disabled="!showPortrait" aria-label="立绘位置"/>
  </k-space>
  <k-novel-stage v-model="open" label="风铃与明信片" @close="stamp = false">
    <k-novel-dialog :speaker="lines[page].speaker" :text="lines[page].text" :interval="65"
      :portrait="portrait" :show-portrait="showPortrait" :portrait-position="position" :flip-portrait="flipPortrait"
      @next="page < lines.length - 1 ? page++ : open = false">
      <template #default="{ done }">
        <k-space v-if="done && page === 2">
          <k-tag>明信片</k-tag>
          <k-button size="small" @click="stamp = !stamp">查看邮戳</k-button>
          <strong v-if="stamp">邮戳上的日期，是十年前的今天。</strong>
        </k-space>
      </template>
    </k-novel-dialog>
  </k-novel-stage>
  <div class="novel-scene portrait-scene">
    <k-novel-dialog :speaker="lines[step].speaker" :text="lines[step].text" :interval="65"
      :portrait="portrait" :show-portrait="showPortrait" :portrait-position="position" :flip-portrait="flipPortrait"
      @next="step = (step + 1) % lines.length" />
  </div>`, function novelDialog() {
    const theme = inject('demoTheme', ref('blue'))
    const showPortrait = ref(true)
    const flipPortrait = ref(false)
    const position = ref('left')
    const character = ref('auto')
    const positions = [{ label: '靠左', value: 'left' }, { label: '居中', value: 'center' }, { label: '靠右', value: 'right' }]
    const characters = [
      { label: '跟随主题', value: 'auto' }, { label: '晴空蓝', value: 'blue' }, { label: '樱花粉', value: 'pink' },
      { label: '蜜柑橙', value: 'orange' }, { label: '薄荷绿', value: 'green' }
    ]
    const portrait = computed(() => '/demo/character-' + (character.value === 'auto' ? theme.value : character.value) + '.webp')
    const step = ref(0)
    const page = ref(0)
    const stamp = ref(false)
    const open = ref(false)
    const lines = [
      { speaker: '小霞', text: '你听，放学的铃声里，好像混进了风铃的声音。' },
      { text: '一阵风吹过，窗台上的明信片翻了个面。背面只有一行字——' },
      { speaker: '小霞', text: '「今天傍晚，老车站见。」\n咦？这不是我小时候的笔迹吗？' }
    ]
    return { step, lines, page, open, stamp, portrait, showPortrait, flipPortrait, position, character, positions, characters }
  }, 'dialog'),
  example('novel-choices', '剧情选项', 'NovelChoices', `
  <k-space>
    <k-button tone="primary" @click="open = true">全屏体验</k-button>
    <k-button :tone="tone" plain @click="palette = true">语义色：{{ tone }}</k-button>
    <k-button tone="danger" plain @click="confirming = true">删除存档</k-button>
    <span role="status">{{ result }}</span>
  </k-space>
  <k-novel-stage v-model="open" label="选择去向">
    <k-novel-choices :options="options" :tone="tone" @select="route = $event; open = false" />
  </k-novel-stage>
  <k-novel-stage v-model="palette" label="选择选项语义色">
    <k-novel-choices :options="colors" @select="tone = $event; palette = false; route = ''" />
  </k-novel-stage>
  <k-novel-stage v-model="confirming" label="你真的要删除吗？" @open="result = ''">
    <k-novel-choices :options="actions" @select="choose" />
    <k-novel-dialog speaker="删除确认" text="你真的要删除吗？" :interval="0" wait-for-choice>
      <k-space><k-tag tone="danger">存档 01</k-tag><strong>老车站的约定</strong></k-space>
    </k-novel-dialog>
  </k-novel-stage>
  <div class="novel-scene">
    <k-novel-choices v-if="!route" :options="options" :tone="tone" @select="route = $event" />
    <k-novel-dialog v-else speaker="小霞" :text="replies[route]" @next="route = ''" />
  </div>`, function novelChoices() {
    const route = ref('')
    const palette = ref(false)
    const tone = ref('primary')
    const colors = toneNames.map(value => ({ label: value, value, tone: value }))
    const open = ref(false)
    const confirming = ref(false)
    const result = ref('')
    const actions = [{ label: '是', value: 'delete', tone: 'danger' }, { label: '点错了', value: 'cancel' }]
    /** 根据选项值展示模拟删除结果并退出，无返回值。 */
    function choose(value) {
      result.value = value === 'delete' ? '已触发删除事件（演示）' : '已取消，存档保留'
      confirming.value = false
    }
    const options = [
      { label: '陪小霞去老车站', value: 'station' },
      { label: '先去问问寄信的邮差', value: 'post' },
      { label: '打开储物柜（还没有钥匙）', value: 'locker', disabled: true }
    ]
    const replies = { station: '那就跑过去吧！赶在最后一班列车进站之前。', post: '好主意！这个时间，他应该还在桥边的邮筒旁。' }
    return { route, options, replies, open, confirming, result, actions, choose, palette, tone, colors }
  }, 'book')
]

export const groups = [
  { title: '基础组件', items: basic }, { title: '表单组件', items: forms },
  { title: '数据展示', items: data }, { title: '导航组件', items: navigation },
  { title: '反馈组件', items: feedback }, { title: '视觉小说组件', items: novel }
]
