import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { promisify } from 'node:util'

const root = new URL('../', import.meta.url)
const run = promisify(execFile)

/** 读取当前包版本和提交号，无入参，返回演示站版本字符串的 Promise。 */
export async function demoVersion() {
  const { version } = JSON.parse(await readFile(new URL('package.json', root), 'utf8'))
  try {
    const { stdout } = await run('git', ['rev-parse', '--short=7', 'HEAD'], { cwd: root, windowsHide: true })
    return `${version}-${stdout.trim()}`
  } catch {
    // 源码压缩包或无 Git 的构建环境也应能生成站点。
    return `${version}-unknown`
  }
}
