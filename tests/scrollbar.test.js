import test from 'node:test'
import assert from 'node:assert/strict'
import { scrollMetrics } from '../src/scrollbar.js'

test('轨道长度独立于视口，滑块按实际可见比例缩放', () => {
  const metrics = scrollMetrics(200, 800, 180, 28)
  assert.deepEqual(metrics, { range: 600, length: 45, travel: 135 })
  assert.equal(scrollMetrics(200, 150, 180, 28).travel, 0)
  assert.equal(scrollMetrics(0, 0, 0, 28).range, 0)
})

test('长内容和极短容器均保留可拖动行程', () => {
  assert.equal(scrollMetrics(200, 20000, 180, 28).length, 28)
  const tiny = scrollMetrics(24, 2000, 20, 28)
  assert.ok(tiny.travel > 0)
  assert.equal(tiny.length + tiny.travel, 20)
})
