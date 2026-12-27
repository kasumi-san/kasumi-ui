import test from 'node:test'
import assert from 'node:assert/strict'
import { h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { KMenu, KMenuItem, KMenuItemGroup, KSubMenu } from '../src/index.js'

test('横向菜单收起两层后仍能定位受控选中项，保留零值索引', async () => {
  const html = await renderToString(h(KMenu, { mode: 'horizontal', modelValue: 0 }, () => [
    h(KMenuItem, { index: 'home' }, () => '首页'),
    h(KSubMenu, { index: 'system', title: '系统' }, () =>
      h(KSubMenu, { index: 'access', title: '权限' }, () =>
        h(KMenuItem, { index: 0 }, () => '角色')))
  ]))
  assert.equal(html.match(/class="k-menu-branch" hidden/g)?.length, 2)
  assert.equal(html.match(/aria-expanded="false"/g)?.length, 2)
  assert.match(html.split('</button>').find(item => item.includes('aria-current="page"')), /<span>角色<\/span>/)
})

test('嵌套选中项保留链接和说明，分类可分别指定收起状态', async () => {
  const html = await renderToString(h(KMenu, { modelValue: 0, defaultOpeneds: ['form', 'choices'] }, () => [
    h(KMenuItemGroup, { title: '基础组件', defaultCollapsed: true }, () => h(KMenuItem, { index: 1 }, () => '按钮')),
    h(KMenuItemGroup, { title: '表单组件' }, () =>
      h(KSubMenu, { index: 'form', title: '表单' }, () =>
        h(KSubMenu, { index: 'choices', title: '选项' }, () =>
          h(KMenuItem, { index: 0, description: 'Radio', href: '#radio' }, () => '单选框'))))
  ]))
  assert.match(html, /aria-expanded="false">基础组件/)
  assert.equal(html.match(/aria-expanded="true"/g)?.length, 3)
  assert.equal(html.match(/aria-current="page"/g)?.length, 1)
  assert.match(html, /<a [^>]*href="#radio"[^>]*aria-current="page"/)
  assert.match(html, /<small>Radio<\/small>/)
})
