import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

test('包导出保留无扩展名模块并正确映射样式、元数据和樱花图片', async () => {
  const { sakuraUrl } = await import('@kasumi-san/kasumi-ui/icons')
  assert.equal(new URL(sakuraUrl).protocol, 'data:')
  assert.equal((await fetch(sakuraUrl)).headers.get('content-type'), 'image/svg+xml')
  for (const name of ['forms', 'styles/basic.css', 'package.json', 'style.css', 'icons']) {
    assert.ok(existsSync(new URL(import.meta.resolve(`@kasumi-san/kasumi-ui/${name}`))), name)
  }
})

test('演示服务独立于工作目录，支持路由、条件请求、压缩与白名单', { timeout: 10000 }, async t => {
  const child = spawn(process.execPath, [fileURLToPath(new URL('../demo/server.js', import.meta.url))], {
    cwd: new URL('.', import.meta.url), env: { ...process.env, PORT: '0' }
  })
  t.after(() => child.kill())
  const [line] = await once(child.stdout, 'data')
  const base = line.toString().trim()
  for (const path of ['preview.html', 'preview.css', 'preview.js', 'designs.js', 'views/dashboard.js', 'views/blog.js', 'views/gallery.js', 'views/landscape.js', 'views/posts.js']) {
    assert.equal((await fetch(`${base}/demo/${path}`)).status, 200, path)
  }
  const page = await fetch(`${base}/component/layout`, { headers: { 'Accept-Encoding': 'gzip' } })
  assert.equal(page.headers.get('content-encoding'), 'gzip')
  assert.match(await page.text(), /demo\/main\.js/)
  const etag = page.headers.get('etag')
  assert.ok(etag)
  const cached = await fetch(base, { headers: { 'If-None-Match': etag } })
  assert.equal(cached.status, 304)
  const image = await fetch(`${base}/demo/sakura-cel-blue-small.webp`, { method: 'HEAD' })
  assert.equal(image.headers.get('content-type'), 'image/webp')
  assert.equal(image.headers.get('content-encoding'), null)
  assert.equal((await fetch(`${base}/package.json`)).status, 404)
  assert.equal((await fetch(`${base}/tests/delivery.test.js`)).status, 404)
})
