import { h, ref, onBeforeUnmount, TransitionGroup } from 'vue'
import { KButton } from './basic.js'
import { KIcon } from './icons.js'

/** 绘制带折角和星光的上传标记，不占用键盘焦点，无入参，返回装饰 SVG。 */
function uploadMark() {
  return h('svg', { class: 'k-upload-mark', viewBox: '0 0 100 64', fill: 'currentColor', 'aria-hidden': true }, [
    h('ellipse', { cx: 50, cy: 57, rx: 35, ry: 4, opacity: .12 }),
    h('rect', { x: 25, y: 11, width: 39, height: 42, rx: 6, transform: 'rotate(-14 45 32)', opacity: .26 }),
    h('path', { d: 'M40 5h21l12 12v30q0 6-6 6H40q-6 0-6-6V11q0-6 6-6' }),
    h('path', { d: 'M61 5v12h12', fill: 'var(--k-air)' }),
    h('path', { d: 'M53 42V21m-9 9 9-9 9 9', fill: 'none', stroke: 'var(--k-surface)', 'stroke-width': 3.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }),
    h('path', { d: 'M15 5q1 9 9 10-8 1-9 10-1-9-9-10 8-1 9-10M85 27q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9', fill: 'var(--k-accent)' })
  ])
}

/**
 * 检查候选文件与选择器限制。
 * @param {{name:string,type:string}} file 文件名与 MIME 类型。
 * @param {string} [accept] 逗号分隔的扩展名或 MIME 类型。
 * @returns {boolean} 是否接受该文件。
 */
export function accepts(file, accept) {
  if (!accept) return true
  return accept.toLowerCase().split(',').some(part => {
    const filter = part.trim()
    if (filter.startsWith('.')) return file.name.toLowerCase().endsWith(filter)
    return filter.endsWith('/*') ? file.type.startsWith(filter.slice(0, -1)) : file.type === filter
  })
}

/** 使用表单请求上传一个文件，根据取消信号中止，返回响应文本。 */
function send({ file, name, action, signal, onProgress }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const body = new FormData()
    body.append(name, file)
    xhr.open('POST', action)
    xhr.upload.onprogress = e => { if (e.lengthComputable) onProgress(Math.round(e.loaded * 100 / e.total)) }
    xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve(xhr.responseText) : reject(new Error(`HTTP ${xhr.status}`))
    xhr.onerror = () => reject(new Error('网络连接失败'))
    xhr.onabort = () => reject(new Error('上传已取消'))
    signal.addEventListener('abort', () => xhr.abort(), { once: true })
    xhr.send(body)
  })
}

export const KUpload = {
  props: {
    action: String, name: { type: String, default: 'file' }, accept: String, multiple: Boolean, drag: Boolean,
    limit: Number, maxSize: Number, disabled: Boolean, autoUpload: { type: Boolean, default: true },
    beforeUpload: Function, httpRequest: Function
  },
  emits: ['change', 'remove', 'success', 'error', 'progress', 'exceed'],
  /** 管理文件队列、校验、上传和中止，返回可拖放的文件控件。 */
  setup(props, { slots, emit, expose }) {
    const input = ref(null)
    const list = ref([])
    const over = ref(false)
    const requests = new Map()
    let uid = 0
    /** 上传一个队列项，将结果与进度发送给调用方。 */
    async function upload(item) {
      if (props.disabled || (!props.action && !props.httpRequest) || requests.has(item.id) || item.status === '完成') return
      const controller = new AbortController()
      requests.set(item.id, controller)
      const signal = controller.signal
      item.status = '上传中'
      item.percent = 0
      try {
        if (props.beforeUpload && await props.beforeUpload(item.file) === false) {
          if (!signal.aborted) item.status = '待上传'
          return
        }
        if (signal.aborted) return
        const response = await (props.httpRequest ?? send)({
          file: item.file, name: props.name, action: props.action, signal,
          onProgress: percent => {
            if (!signal.aborted && item.status === '上传中') {
              item.percent = Math.max(0, Math.min(100, percent))
              emit('progress', item.percent, item.file)
            }
          }
        })
        if (signal.aborted) return
        item.status = '完成'
        item.percent = 100
        emit('success', response, item.file)
      } catch (error) {
        if (signal.aborted) return
        item.status = '失败'
        emit('error', error, item.file)
      } finally {
        if (requests.get(item.id) === controller) requests.delete(item.id)
      }
    }
    /** 校验文件列表并加入队列，不符合约束时发出事件。 */
    function add(files) {
      if (props.disabled) return
      for (const file of Array.from(files).slice(0, props.multiple ? files.length : 1)) {
        if (props.limit && list.value.length >= props.limit) { emit('exceed', file); break }
        if (!accepts(file, props.accept) || (props.maxSize && file.size > props.maxSize)) {
          emit('error', new Error('文件类型或大小不符合要求'), file)
          continue
        }
        list.value.push({ id: ++uid, file, percent: 0, status: '待上传' })
        emit('change', list.value.map(row => row.file))
        if (props.autoUpload) upload(list.value.at(-1))
      }
    }
    /** 取消指定项或整个队列的上传，无返回值。 */
    function abort(target) {
      for (const item of list.value) {
        if (target && item !== target) continue
        requests.get(item.id)?.abort()
        requests.delete(item.id)
        if (item.status === '上传中') item.status = '待上传'
      }
    }
    /** 移除指定队列项并通知当前文件列表。 */
    function remove(item) {
      abort(item)
      list.value = list.value.filter(row => row !== item)
      emit('remove', item.file)
      emit('change', list.value.map(row => row.file))
    }
    /** 批量中止并清空队列，逐项通知移除，仅发布一次列表变更，无参数和返回值。 */
    function clearFiles() {
      const removed = list.value
      if (!removed.length) return
      abort()
      list.value = []
      for (const item of removed) emit('remove', item.file)
      emit('change', [])
    }
    expose({ submit: () => Promise.all(list.value.map(upload)), abort, clearFiles })
    onBeforeUnmount(() => abort())
    return () => h('div', { class: 'k-upload' }, [
      h('input', {
        ref: input, type: 'file', hidden: true, accept: props.accept, multiple: props.multiple, disabled: props.disabled,
        onChange: event => { add(event.target.files); event.target.value = '' }
      }),
      props.drag ? h('button', {
        type: 'button', disabled: props.disabled, class: ['k-drop', { 'is-over': over.value }],
        onClick: () => input.value.click(),
        onDragover: event => { event.preventDefault(); over.value = !props.disabled },
        onDragleave: () => { over.value = false },
        onDrop: event => { event.preventDefault(); over.value = false; add(event.dataTransfer.files) }
      }, slots.default?.() ?? [uploadMark(), h('span', '拖拽文件到这里，或点击选择')]) :
        h(KButton, { disabled: props.disabled, tone: 'primary', onClick: () => input.value.click() }, () => slots.default?.() ?? '选择文件'),
      slots.tip?.(),
      h(TransitionGroup, { tag: 'div', name: 'k-slide' }, () => list.value.map(item => h('div', {
        key: item.id, class: ['k-file', { 'k-danger': item.status === '失败', 'k-success': item.status === '完成' }],
        style: { '--file-progress': item.status === '上传中' ? `${item.percent}%` : '0%' }
      }, [
        h(KIcon, { name: 'file-text', size: 17 }), h('span', item.file.name), h('small', item.status === '上传中' ? `${item.percent}%` : item.status),
        item.status === '失败' && h('button', { type: 'button', class: 'k-action', disabled: props.disabled, onClick: () => upload(item) }, '重试'),
        h('button', { type: 'button', class: 'k-action', disabled: props.disabled, onClick: () => remove(item) }, '移除')
      ])))
    ])
  }
}
