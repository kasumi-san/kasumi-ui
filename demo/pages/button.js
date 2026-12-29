import model from '../setup/button.js'
import { section, variant } from '../sections.js'

export default [
  section('深色与浅色', `
  <div class="samples">
    <k-space v-for="style in ['dark','light']" :key="style">
      <span>{{ style === 'dark' ? '深色按钮' : '浅色按钮' }}</span>
      <k-button tone="primary" :variant="style">主要按钮</k-button>
      <k-button tone="success" :variant="style">成功按钮</k-button>
      <k-button tone="warning" :variant="style">警告按钮</k-button>
      <k-button tone="danger" :variant="style">危险按钮</k-button>
      <k-button tone="info" :variant="style">信息按钮</k-button>
      <k-button tone="dark" :variant="style">墨色按钮</k-button>
    </k-space>
  </div>
  <k-divider/>
  <k-space vertical :gap="16">
    <k-space>
      <k-segmented v-model="buttonVariant" aria-label="辅助操作配色" :options="[{label:'深色',value:'dark'},{label:'浅色',value:'light'}]"/>
      <k-text>切换辅助操作配色，主按钮保持深色。</k-text>
    </k-space>
    <k-space class="button-actions">
      <k-button tone="primary" variant="dark" icon="plus">新建文章</k-button>
      <k-button>取消</k-button>
      <k-button tone="success" :variant="buttonVariant">通过</k-button>
      <k-button tone="warning" :variant="buttonVariant">提醒</k-button>
      <k-button tone="danger" :variant="buttonVariant">删除</k-button>
      <k-button tone="info" :variant="buttonVariant">导出</k-button>
    </k-space>
  </k-space>`, model),
  variant('朴素、图标与状态', `
  <div class="samples">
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
      <k-button aria-label="收藏" :tone="value ? 'danger' : ''" :aria-pressed="value" @click="value = !value"><k-icon name="heart"/></k-button>
    </k-space>
    <k-space>
      <span>形态与状态</span>
      <k-button tone="primary" sparkle>开始</k-button>
      <k-button round tone="primary">圆角按钮</k-button>
      <k-button circle icon="heart" tone="danger" aria-label="喜欢"/>
      <k-button text tone="primary">文字按钮</k-button>
      <k-button loading>加载中</k-button>
      <k-button disabled>禁用按钮</k-button>
    </k-space>
  </div>`, false),
  variant('尺寸与形状', `
  <k-space vertical>
    <k-switch v-model="value">胶囊圆角</k-switch>
    <k-space>
      <k-button v-for="size in ['small','default','large']" :key="size" :size="size" :round="value" tone="primary">{{ size }}</k-button>
    </k-space>
  </k-space>`, true),
  variant('加载与禁用', `
  <k-space>
    <k-switch v-model="value">提交中</k-switch>
    <k-button tone="success" :loading="value" @click="value = true">提交</k-button>
    <k-button :disabled="!value" @click="value = false">取消提交</k-button>
  </k-space>`, false)
]
