import model from '../setup/button.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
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
      <span>设计风格</span>
      <k-button tone="primary" variant="campus">青空学园</k-button>
      <k-button tone="primary" variant="sakura">樱色物语</k-button>
      <k-button tone="primary" variant="comic">漫画时刻</k-button>
      <k-button tone="primary" variant="tech">幻想终端</k-button>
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
  </div>`, model),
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
