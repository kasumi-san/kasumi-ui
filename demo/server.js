import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' }
const port = Number(process.env.PORT || 5173)

/** 根据请求路径返回白名单内的演示资源，未找到时写入 404。 */
async function serve(request, response) {
  const path = new URL(request.url, 'http://localhost').pathname
  const file = path === '/' || /^\/component\/[a-z0-9-]+\/?$/.test(path) ? '/demo/index.html' : path
  const allowed = /^\/(demo|src)(\/[\w-]+)+\.(js|css|html|png|svg|webp)$/.test(file)
  try {
    if (!allowed && !['/node_modules/vue/dist/vue.esm-browser.prod.js', '/tests/browser.html', '/tests/browser.js'].includes(file)) throw new Error('未知资源')
    const data = await readFile(`.${file}`)
    response.writeHead(200, { 'Content-Type': `${types[extname(file)]}; charset=utf-8` })
    response.end(data)
  } catch {
    response.writeHead(404).end('Not found')
  }
}

createServer(serve).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`))
