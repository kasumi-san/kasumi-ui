import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname } from 'node:path'
import { promisify } from 'node:util'
import { gzip } from 'node:zlib'
import { demoVersion } from './version.js'

const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' }
const port = Number(process.env.PORT || 5173)
const compress = promisify(gzip)
const cache = new Map()
const entries = new Set(['/node_modules/vue/dist/vue.esm-browser.prod.js', '/tests/browser.html', '/tests/browser.js'])

/** 根据请求路径返回白名单内的演示资源，未找到时写入 404。 */
async function serve(request, response) {
  const path = new URL(request.url, 'http://localhost').pathname
  const file = path === '/vendor/vue.js' ? '/node_modules/vue/dist/vue.esm-browser.prod.js' :
    path === '/' || /^\/component\/[a-z0-9-]+\/?$/.test(path) ? '/demo/index.html' : path
  const allowed = /^\/(demo|src)(\/[\w-]+)+\.(js|css|html|png|svg|webp)$/.test(file)
  try {
    if (!allowed && !entries.has(file)) throw new Error('未知资源')
    const url = new URL(`..${file}`, import.meta.url)
    const { size, mtimeMs } = await stat(url)
    const version = file === '/demo/index.html' ? await demoVersion() : ''
    const etag = `W/"${size}-${mtimeMs}-${version}"`
    const type = types[extname(file)]
    const text = type.startsWith('text/') || type === 'image/svg+xml'
    const headers = { ETag: etag, 'Cache-Control': 'no-cache', Vary: 'Accept-Encoding' }
    if (request.headers['if-none-match']?.split(/,\s*/).includes(etag)) return response.writeHead(304, headers).end()
    headers['Content-Type'] = text ? `${type}; charset=utf-8` : type
    const gzipAllowed = request.headers['accept-encoding']?.split(',').some(entry => {
      const [encoding, weight] = entry.trim().split(/\s*;\s*q=/i)
      return encoding.toLowerCase() === 'gzip' && (weight === undefined || Number(weight) > 0)
    })
    let resource = cache.get(file)
    if (resource?.etag !== etag) {
      const data = await readFile(url)
      resource = { etag, data: version ? Buffer.from(data.toString().replace('__DEMO_VERSION__', version)) : data }
      cache.set(file, resource)
    }
    let data = resource.data
    if (text && size > 512 && gzipAllowed) {
      resource.gzip ??= compress(data)
      data = await resource.gzip
      headers['Content-Encoding'] = 'gzip'
    }
    headers['Content-Length'] = data.length
    response.writeHead(200, headers).end(request.method === 'HEAD' ? undefined : data)
  } catch {
    response.writeHead(404).end('Not found')
  }
}

const server = createServer(serve)
server.listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${server.address().port}`))
