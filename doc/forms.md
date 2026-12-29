# 表单组件

从 `@kasumi-san/kasumi-ui/forms` 导入表单组件或注册插件，加载 `@kasumi-san/kasumi-ui/style.css`。多数输入控件支持 `disabled` 和 `v-model`；KUpload 通过事件和实例方法管理队列。输入框、选择器等可用 `size="small"`、`size="large"`，KRate、KTransfer、KTree 不提供统一尺寸参数。`tone` 取值见[语义色](components.md#语义色)。

## 下拉选择

多选标签和搜索输入共用可换行的内容区，清空按钮和展开箭头独立对齐。已选项显示勾选图标，当前键盘活动项显示左侧标记；选择器保留原生输入焦点及表单字段。

选中项按模型顺序显示和提交，当前候选集没有对应值时以原始值显示，更新选项后恢复标签。列表更新时按值保留可用的活动项。

也可在 KSelect 内放入 `<k-option value="a" label="选项 A"/>`，支持 v-for、disabled 和自定义默认插槽。显式 options 优先。

```vue
<script setup>
import { ref } from 'vue'
const picked = ref([0])
const options = [
  { label: '晴空', value: 0 }, { label: '樱花', value: 1 },
  { label: '未开放', value: 2, disabled: true }
]
</script>

<template>
  <k-select v-model="picked" :options="options" multiple filterable clearable
    :multiple-limit="2" placeholder="选择主题" />
</template>
```

KSelect 采用组合框与自绘列表，以便主题化选中标记、禁用项、标签和搜索结果。`options` 要求唯一的字符串、数字或布尔 value，单选绑定一个值，多选绑定数组。`multipleLimit` 为正时限制最多选择数量，达到限制仍可取消已选项。`name` 会为选中项生成同名隐藏表单字段。`clearable` 清空后单选为 null、多选为 []。`loading` 显示加载状态，`emptyText` 设置无匹配提示，`#option` 接收 `{item, checked}`，`#empty` 替换无结果内容。

点击或按方向键展开，输入文字按 label 筛选（需 `filterable`），上下键循环定位，Enter 选择，Esc 或焦点移出时关闭。菜单根据视口余量选择上方或下方，通过原生 Popover 顶层绘制，保留原表单与主题归属。事件：`change` 发送新值，`clear` 通知清空，`visible-change` 发送展开布尔值。

## 单选、复选与开关

KRadio 用 `value` 对比当前模型，同组使用相同 `name`。KCheckbox 支持布尔值或按 `value` 增删的数组；`indeterminate` 显示半选，由父层根据已选数计算。两者均可使用 `border`、`button`、`tone`。自绘外观保留原生 input 以支持 Tab、空格和同名单选方向键。

KRadioGroup 和 KCheckboxGroup 传入与 KSelect 相同的 `options`，或在插槽内用 KRadio、KRadioButton 或 KCheckbox 声明带 value 的选项。共享组级 `name`、`disabled`、`size`、`tone`、`vertical`、`border`、`button`。选项对象或插槽子组件的 `tone` 可覆盖组级语义色。复选组用数组绑定，`min`、`max` 限制数量。KSwitch 绑定布尔值，支持 `tone`、`activeText`、`inactiveText` 和 `loading`，默认插槽优先。选择和开关变化同时触发 `change`。

## 输入与滑动

KInput、KTextarea 在输入法组合结束后才更新模型，布尔 `readonly` 禁止清空。KInputNumber 清空或输入非有限数时恢复模型值，不会写入 0。

### 选择器和评分

日历用 `aria-current="date"` 和圆点标记今天，用 `aria-pressed` 标记选中日。打开时间面板时，每一列自动定位已有值；滚动范围允许时将它居中，不改变外层页面位置。预设颜色会按当前 HEX 输入高亮，十六进制大小写等价。

- KDatePicker 双向绑定本地 `YYYY-MM-DD`，min/max 为同格式的包含端点边界；disabledDate(Date) 返回 true 时不可选。按本地年月日生成周一开始的六周网格，不依赖 UTC 转换。
- KTimePicker 绑定 `HH:mm` 或启用 seconds 后的 `HH:mm:ss`。step 为正整数分钟间距，min/max 为同格式边界；点确定才提交。KColorPicker 绑定 `#RRGGBB`，colors 提供预设。三类选择器均支持 placeholder、size、disabled、clearable，清空为空字符串；change 回传新值。
- KRate 绑定整数，默认 max=5，可传 icon、disabled、showScore、clearable；重复点击选中项可清空至 0。
- KTransfer 的 data 为 `{key,label,disabled?}[]`，v-model 为右栏键数组。filterable 启用过滤，titles 为左右标题，change 返回 `(keys,direction,movedKeys)`。只移动当前可见且可用的勾选项。
- KTree 的 data 使用 `{id,label,children?,disabled?}`，nodeKey 默认 id，要求键全局唯一。showCheckbox 时 v-model 绑定全选键数组，以叶子键汇总父项；check 发送全选和半选键。checkStrictly 关闭联动。filter 按标签匹配并保留祖先。展开使用 defaultExpandAll 或 v-model:expandedKeys。

### 文件上传

默认拖拽区带内联 SVG 图标，提供默认插槽时图标和文字一起被替换。上传队列中的进度线使用请求上报的百分比；状态同时保留文字说明。

开启 `drag` 后，整个拖拽区是一个按钮，点击或用 Enter、空格选择文件，松开拖入的文件进入相同的上传队列。默认插槽替换整条提示，请直接放文案或图标；额外说明放在 `#tip`。关闭 `drag` 时使用普通按钮。

`<k-upload action="/api/files" name="file" multiple drag :limit="3" accept="image/*"/>` 默认自动以 multipart/form-data POST 到 action，2xx 视为成功，响应为文本。没有 action 和 httpRequest 时只选择文件。maxSize 按单文件字节限制；change 传 File[]，超限触发 exceed，校验或网络错误触发 error(error,file)。客户端 accept 仅用于筛选，服务端负责实际校验。

beforeUpload(file) 可异步返回 false 拒绝发送，此时保留为待上传，不触发 error；抛错或拒绝 Promise 则按失败处理。httpRequest({file,name,action,signal,onProgress}) 可替代默认请求，返回 Promise，调用 onProgress(0–100) 上报进度；success 传响应和文件。autoUpload=false 时用 ref.submit() 启动；abort() 中止队列，clearFiles() 中止并清空非空队列，逐项触发 remove 后仅触发一次 change，卸载自动中止。

- KInput、KTextarea 绑定字符串，原生属性与输入事件传给内部控件，class 和 style 放在外层。`prefixIcon`、`suffixIcon` 使用图标名，`clearable` 清空时发出 clear，`showCount` 配合 `maxlength` 显示计数。
- KInputNumber 绑定数字。点击加减或提交输入后按 `precision`（0–20，默认 10）舍入，再限制在 `min` 和 `max` 之间。`step` 默认 1，上下限默认不限制。
- KSlider 绑定数值，可传 `tone`、`min`、`max` 和原生 `step`，范围默认 0–100。

## 表单校验

`KForm.validateDebounce` 设置 change 校验延迟（毫秒，默认 0），不延迟失焦或提交。提交期间模型或字段集合变化时，重新检查全套规则，仅最新提交可以发事件；重置、清除校验和卸载取消待提交结果。自定义校验函数应只读取模型，避免写回导致重复校验。

在 `<k-form :model="model" :rules="rules" @submit="save">` 内，以 `<k-form-item prop="name" label="姓名" required>` 包裹双向绑定到 `model.name` 的控件。表单支持 `inline`、`disabled` 和 `labelWidth`。

- `prop` 对应顶层字段；表单 `rules` 按字段名映射到规则或规则数组，单项 `rules` 优先。
- 规则支持 `required`、`min/max`（数字大小或长度）、`pattern`、`message`、`trigger`（change 或 blur）及异步 `validator(value, model)`。返回 false、非空错误文字或抛错表示失败。
- 提交校验全部规则，成功触发 `submit`，失败触发 `invalid`；两者均带 model。
- 组件 ref 的 `validate`、`validateField` 返回 `Promise<boolean>`；`resetFields` 恢复初始可结构化克隆值，`clearValidate` 清除错误，均可传字段名或数组。
