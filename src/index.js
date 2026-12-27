import * as basic from './basic.js'
import * as layout from './layout.js'
import * as forms from './forms.js'
import * as data from './data.js'
import * as navigation from './navigation.js'
import * as feedback from './feedback.js'
import * as icons from './icons.js'

export * from './basic.js'
export * from './layout.js'
export * from './forms.js'
export * from './data.js'
export * from './navigation.js'
export * from './feedback.js'
export * from './theme.js'
export * from './icons.js'

/** 向传入的 Vue 应用注册所有 K 前缀组件，无返回值。 */
export function install(app) {
  for (const group of [basic, layout, forms, data, navigation, feedback, icons]) {
    for (const [name, component] of Object.entries(group)) {
      if (name.startsWith('K')) app.component(name, component)
    }
  }
}

export default { install }
