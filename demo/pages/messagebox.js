import { KMessage, KMessageBox } from '../../src/services.js'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
  <k-space>
    <k-button @click="KMessageBox.alert('操作已经完成').catch(() => {})">提示</k-button>
    <k-button @click="KMessageBox.confirm('是否保存？').then(() => KMessage.success('已保存')).catch(() => {})">确认</k-button>
    <k-button @click="KMessageBox.prompt('请输入昵称').then(result => KMessage(result.value)).catch(() => {})">输入</k-button>
  </k-space>`, function boxes() {
    return { KMessageBox, KMessage }
  }),
  variant('自定义确认文案', `
  <k-button @click="KMessageBox.confirm('离开前保存修改吗？','编辑中',{confirmText:'保存',cancelText:'继续编辑'}).then(() => value = '已保存').catch(() => value = '编辑中')">离开</k-button>
  <k-text>{{ value }}</k-text>`, '编辑中')
]
