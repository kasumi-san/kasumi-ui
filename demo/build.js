import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { groups } from './catalog.js'
import { demoVersion } from './version.js'

const root = new URL('../', import.meta.url)
const output = new URL('dist/', root)
const pages = groups.flatMap(group => group.items)
const template = await readFile(new URL('demo/index.html', root), 'utf8')
const html = template.replace('__DEMO_VERSION__', await demoVersion())

/** 将项目内指定资源复制到静态目录，可另设目标相对路径，返回复制任务。 */
function copy(source, destination = source) {
  return cp(new URL(source, root), new URL(destination, output), { recursive: true })
}

await rm(output, { recursive: true, force: true })
await mkdir(output)
const images = (await readdir(new URL('demo/', root))).filter(name => name.endsWith('.webp'))
const assets = ['catalog.js', 'main.js', 'main.css', 'examples.css', 'parameters.js', 'sections.js', 'pages', 'setup',
  'designs.js', 'preview.html', 'preview.css', 'preview.js', 'views', ...images]
await Promise.all([
  copy('src'), copy('LICENSE'),
  copy('node_modules/vue/dist/vue.esm-browser.prod.js', 'vendor/vue.js'),
  copy('node_modules/vue/LICENSE', 'vendor/vue-LICENSE.txt'),
  ...assets.map(name => copy(`demo/${name}`))
])

// 每个组件都有真实的目录首页，普通静态服务器即可处理深链接刷新。
await writeFile(new URL('index.html', output), html)
for (const { id } of pages) {
  const directory = new URL(`component/${id}/`, output)
  await mkdir(directory, { recursive: true })
  await writeFile(new URL('index.html', directory), html)
}
console.log(`dist/ 已生成总览和 ${pages.length} 个组件页`)
