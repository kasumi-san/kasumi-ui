import { ref } from 'vue'
import { KMessage, KMessageBox, KNotification } from '../src/services.js'
import { toneNames } from '../src/theme.js'

/** 从标题、模板、初始化函数和可选声明生成运行视图与复制代码。 */
export function section(label, template, setup, declarations) {
  const source = template.trimEnd().replace(/^\n/, '')
  const body = declarations ?? setup?.toString().split(/\r?\n/).slice(1, -2).map(line => line.slice(4)).join('\n')
  const bindings = ['ref', 'reactive', 'computed', 'inject'].filter(name => body?.includes(`${name}(`))
  const services = ['KMessage', 'KMessageBox', 'KNotification', 'toneNames'].filter(name => new RegExp(`\\b${name}\\b`).test(source + body))
  const imports = [bindings.length && `import { ${bindings.join(', ')} } from 'vue'`,
    services.length && `import { ${services.join(', ')} } from 'kasumi-ui'`].filter(Boolean).join('\n')
  const script = imports || body ? `<script setup>\n${[imports, body].filter(Boolean).join('\n')}\n</script>\n\n` : ''
  return { label, view: { template: source, setup }, code: `${script}<template>\n${source}\n</template>` }
}

/** 根据标题、模板和可选 JSON 初值创建独立的参数示例。 */
export function variant(label, template, initial) {
  const seed = JSON.stringify(initial)
  /** 每次挂载创建独立模型并提供模板使用的服务，无入参，返回示例绑定。 */
  function setup() {
    return { value: ref(seed === undefined ? undefined : JSON.parse(seed)), KMessage, KMessageBox, KNotification, toneNames }
  }
  return section(label, template, setup, seed === undefined ? '' : `const value = ref(${seed})`)
}
