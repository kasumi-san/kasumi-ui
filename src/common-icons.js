// 24 × 24 线性图标，方向与现有 arrow、up、down 保持一致。
const ring = 'M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 1 1 0-19Z'
const page = 'M5 2.5h9l5 5v14H5zM14 2.5v5h5'
const speaker = 'M3 9h4l5-5v16l-5-5H3z'
const latch = 'M4.5 10h15v11h-15zM12 14v3'

export const commonShapes = {
  home: 'M2.5 11 12 3l9.5 8M5 9v12h5v-7h4v7h5V9',
  settings: 'M10 2.5h4l.7 2.8 1.8 1 2.8-.8 2 3.5-2.1 2v2l2.1 2-2 3.5-2.8-.8-1.8 1-.7 2.8h-4l-.7-2.8-1.8-1-2.8.8-2-3.5 2.1-2v-2L2.7 9l2-3.5 2.8.8 1.8-1zM15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0Z',
  'chevron-left': 'M15 6l-6 6 6 6',
  'chevron-right': 'M9 6l6 6-6 6',
  'arrow-left': 'M20 12H4l6-6M4 12l6 6',
  'arrow-up': 'M12 20V4l-6 6M12 4l6 6',
  'arrow-down': 'M12 4v16l-6-6M12 20l6-6',
  'more-horizontal': 'M4 12h1M11.5 12h1M19 12h1',

  minus: 'M5 12h14',
  refresh: 'M20.5 4v5h-5M3.5 20v-5h5M20.5 9A9 9 0 0 0 4 8M3.5 15A9 9 0 0 0 20 16',
  save: 'M4 3h12l4 4v14H4zM8 3v5h6V3M8 21v-8h8v8',
  upload: 'M12 15V3L7 8m5-5 5 5M4 15v5h16v-5',
  filter: 'M3 4h18v2l-7 8v5l-4 2v-7L3 6z',
  share: 'M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 10.5l8-4M8 13.5l8 4',
  undo: 'M9 4 3 10l6 6M3 10h9q9 0 9 9',
  redo: 'M15 4l6 6-6 6M21 10h-9q-9 0-9 9',

  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21q0-6.5 8-6.5t8 6.5Z',
  users: 'M12 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM2 20q0-5.5 6.5-5.5T15 20ZM15.5 4.5a3.5 3.5 0 0 1 0 7M17 14.5q5 .7 5 5.5h-3',
  'user-plus': 'M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21q0-6.5 7-6.5t7 6.5ZM19 8v6m-3-3h6',
  lock: latch + 'M7.5 10V7a4.5 4.5 0 0 1 9 0v3',
  unlock: latch + 'M7.5 10V7a4.5 4.5 0 0 1 9 0',
  key: 'M12 15.5A5.5 5.5 0 1 1 6.5 10a5.5 5.5 0 0 1 5.5 5.5ZM10.5 11.5 19 3l2 2m-5 1 3 3M6 16h.2',
  login: 'M12 3h8v18h-8M3 12h12l-4-4m4 4-4 4',
  logout: 'M12 3H4v18h8M9 12h12l-4-4m4 4-4 4',

  file: page,
  'file-text': page + 'M9 12h6m-6 4h4',
  folder: 'M3 4h7l2 3h9v13H3z',
  'folder-open': 'M2.5 20V4H10l2 3h7v4M2.5 20l3-9h16l-3 9z',
  image: 'M3 4h18v16H3zM3 16l5-5 5 5 4-4 4 4M15 8h.5',
  paperclip: 'M19.5 12 12 19.5a5.3 5.3 0 0 1-7.5-7.5L13 3.5a3.5 3.5 0 0 1 5 5L9.5 17a1.7 1.7 0 0 1-2.4-2.4L15 6.7',
  eye: 'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  'eye-off': 'M4 3l16 18M6.5 6.5Q4 9 2 12q6 9 13 7M10 5q6-2 12 7l-3 4M9 10q-2 6 5 5',

  bell: 'M4 18l2-4V9a6 6 0 0 1 12 0v5l2 4zM10 21h4',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  send: 'M2.5 10 21 3l-6 18-4-7zM11 14 21 3',
  'help-circle': ring + 'M9 9a3 3 0 1 1 5 2.2q-2 1.3-2 2.3M12 17v.2',
  'info-circle': ring + 'M12 7v.2M10 11h2v6m-2.5 0h5',
  'check-circle': ring + 'M7.5 12l3 3 6-6',
  'x-circle': ring + 'M9 9l6 6m0-6-6 6',
  'warning-triangle': 'M12 3 22 20H2zM12 10v3m0 3.5v.1',

  calendar: 'M3 5h18v16H3zM7.5 3v4m9-4v4M3 10h18M8 15h3',
  clock: ring + 'M12 6.5v6l4 2',
  play: 'M6.5 3.5 20 12 6.5 20.5z',
  pause: 'M5 4h4v16H5zM15 4h4v16h-4z',
  stop: 'M5 5h14v14H5z',
  volume: speaker + 'M16 9q2 3 0 6M19 6q5 6 0 12',
  'volume-off': speaker + 'M16 9l6 6m0-6-6 6',
  fullscreen: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'
}
