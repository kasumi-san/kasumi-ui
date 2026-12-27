import { ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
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
  variant('禁用与选中状态', `
  <k-menu v-model="value" mode="horizontal">
    <k-menu-item index="1">作品</k-menu-item><k-menu-item index="2">收藏</k-menu-item><k-menu-item index="3" disabled>草稿</k-menu-item>
  </k-menu>`, '2')
]
