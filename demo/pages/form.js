import { reactive, ref } from 'vue'
import { section, variant } from '../sections.js'

export default [
  section('基础用法', `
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
  }),
  variant('行内查询', `
  <k-form inline :model="value" @submit="KMessage('查询：' + value.name)">
    <k-form-item label="名称" prop="name" required><k-input v-model="value.name" clearable/></k-form-item>
    <k-button type="submit" tone="primary">查询</k-button>
  </k-form>`, { name: 'Kasumi' })
]
