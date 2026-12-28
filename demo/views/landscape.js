import { useId } from 'vue'

// 同一片海岸在不同时间的天空、云、海面、远山与近景配色。
const skies = {
  sea: ['#76c5f7','#fff6db','#56add5','#759ccc','#2c517b'],
  paper: ['#9fdace','#fffae7','#90ccc2','#679f9b','#25586a'],
  sunset: ['#b08bd2','#ffd393','#ed9193','#b77e9b','#513c69'],
  spring: ['#a5c2ff','#ffe3ef','#85b9eb','#987fbc','#564372'],
  night: ['#29346a','#ac98ce','#4f75b1','#52568c','#1a234b']
}

export default {
  props: { scene: String },
  /** 使用实例级渐变与图形 ID 绘制可裁切的海岸插景，返回模板变量。 */
  setup() { return { id: `coast-${useId()}`, skies } },
  computed: {
    /** 根据场景名返回当前插景色板。 */
    colors() { return skies[this.scene] ?? skies.sea }
  },
  template: `
  <svg viewBox="0 0 720 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class="coast">
    <defs>
      <linearGradient :id="id" x2="0" y2="1"><stop :stop-color="colors[0]"/><stop offset="1" :stop-color="colors[1]"/></linearGradient>
      <linearGradient :id="id+'water'" x2="0" y2="1"><stop :stop-color="colors[1]"/><stop offset="1" :stop-color="colors[2]"/></linearGradient>
      <g :id="id+'petals'" fill="#ffbcd4"><circle cx="5" cy="8" r="16"/><circle cx="-13" cy="3" r="12"/><circle cx="14" cy="-4" r="14"/><circle cx="-1" cy="-9" r="17"/><circle cx="21" cy="7" r="8" fill="#ffe2ea"/><circle cx="2" cy="-1" r="9" fill="#ffdae7"/></g>
    </defs>
    <path :fill="'url(#'+id+')'" d="M0 0h720v183H0z"/>
    <circle cx="455" cy="94" r="42" fill="#fff8da" opacity=".26"/><circle cx="455" cy="94" r="32" fill="#fffbe8"/>
    <g fill="white" :opacity="scene==='night' ? 0.13 : 0.77">
      <path d="M90 91h192q-11-8-43-7c-13-20-38-20-47-12-8-36-58-36-68 0q-24-3-34 19M519 76h207V20q-27-5-39 15-29-4-36 23c-4-28-61-39-74 2q-32-8-58 16"/>
      <path d="M301 122l98-4 12 4h-110M403 109l64-3 2 3zm87-24 118-3-29 4zM141 101l93-2-13 4z"/>
    </g>
    <path :fill="colors[3]" opacity=".6" d="M0 147L103 108 193 146 252 115 304 139 359 153 401 160 487 119 563 151 610 126 720 151V195H0Z"/>
    <path :fill="colors[3]" d="M0 169Q142 178 260 125L321 86 344 86 375 111 436 147 545 180H0Z"/>
    <path fill="#f8f6ff" d="M263 124L321 86 344 86 375 111 396 123 359 111 371 126 341 104 332 115 325 101 293 126 309 104Z"/>
    <path :fill="'url(#'+id+'water)'" d="M0 174H720V270H0Z"/>
    <path :fill="colors[4]" opacity=".67" d="M720 114Q644 125 603 149L521 166 490 177H720ZM0 131L73 147 153 159 241 189H0Z"/>
    <g stroke="#fffbe3" stroke-linecap="round" opacity=".8"><path v-for="n in 37" :key="n" :d="'M'+(75+n*113%590)+' '+(178+n*17%73)+'h'+(6+n*13%38)"/><path d="M430 179h51m-43 5h38m-29 5h20m-38 9h16m17 3h18m-50 10h34"/></g>
    <g :stroke="colors[4]" fill="none" stroke-width="1.6"><path d="M382 54q7-3 10 4 0-7 9-10m9 20q5-2 8 3 1-6 7-7M345 39q5-2 7 3 2-5 8-6"/></g>
    <g :fill="colors[4]">
      <path d="M0 214L170 215 327 257 504 270H0ZM720 193L634 210 585 240 491 270H720Z"/>
      <g v-if="scene==='sea'">
        <path d="M188 245h7V32h-7zM169 51h47v4h-47zM563 245h6V80h-6zM548 93h36v4h-36z"/>
        <path d="M0 16Q69 47 192 41Q335 107 566 87Q660 83 720 68M0 27Q84 60 192 54Q335 117 566 96Q670 93 720 78" fill="none" :stroke="colors[4]"/>
        <path d="M0 244H720V250H0ZM0 257H720V261H0Z"/>
        <g transform="translate(275 201)"><rect width="225" height="42" rx="7" fill="#f9f5ed"/><path d="M0 30H225V36H0Z" :fill="colors[2]"/><rect v-for="n in 10" :key="n" :x="n*21-14" y="6" width="16" height="18" rx="2"/><path d="M38 0l13-13L65 0M160 0l13-13 15 13" fill="none" :stroke="colors[4]" stroke-width="2"/></g>
      </g>
      <g v-else-if="scene==='spring'"><path d="M542 223h9V97h-9zm63 10h9V97h-9zm-80-120h104v6H525zm-14-26q65 10 132 0l-6 12H517z"/></g>
      <g v-else-if="scene==='paper'">
        <path d="M0 0H720V270H0Z" fill="#c7e6df"/>
        <path d="M0 270 375 0H600L220 270Z" fill="#f2f5e8"/>
        <g transform="rotate(-12 360 135)"><rect x="216" y="48" width="288" height="188" rx="5" fill="#48837e"/>
          <path d="M222 36Q290 23 360 45Q423 22 498 36V227Q419 209 360 232Q287 210 222 227Z" fill="#fffcf1"/>
          <path d="M360 45V232" stroke="#d3cabb" stroke-width="3"/>
          <path v-for="n in 9" :key="n" :d="'M241 '+(54+n*15)+'h91M380 '+(54+n*15)+'h89'" stroke="#a3b6b8" stroke-width="2"/>
          <g transform="rotate(27 416 130)"><rect x="417" y="57" width="10" height="141" rx="4"/><path d="M417 196h10l-5 17Z" fill="#e8b16a"/></g>
        </g>
        <circle cx="529" cy="49" r="46" fill="white"/><circle cx="529" cy="49" r="37" fill="#965f40"/><path d="M500 33q17-19 38-12" fill="none" stroke="#e8ba89" stroke-width="4"/>
      </g>
      <g v-else>
        <g v-for="n in 17" :key="n" :transform="'translate('+(n*43-48)+' '+(142+n*31%80)+')'">
          <rect width="48" height="140"/><path d="M7 12h6m7 0h6m7 0h6M7 24h6m20 0h6M7 36h6m7 0h6M7 48h6m20 0h6" stroke="#ffdd9d" stroke-width="5"/>
        </g>
        <path d="M195 236L235 18 275 236M216 102H254M203 167H265M212 192L251 135M260 192L221 135" fill="none" :stroke="colors[4]" stroke-width="5"/>
        <path d="M235 75V6" :stroke="colors[4]" stroke-width="4"/><circle cx="235" cy="7" r="4" fill="#ffc29d"/>
      </g>
    </g>
    <g v-if="scene==='spring'" :stroke="colors[4]" stroke-width="6" fill="none"><path d="M725 18Q621 4 511 48l-88 23m136-38-41 51M14 0l181 64 104-5"/></g>
    <g v-if="scene==='spring'"><use v-for="n in 28" :key="n" :href="'#'+id+'petals'" :transform="'translate('+(n<14?420+n*23:150+(n-14)*12)+' '+(n<14?64-n*5+n*27%42:n*7%60)+')'"/></g>
    <g v-if="scene==='night'" fill="white"><circle v-for="n in 38" :key="n" :cx="n*57%700" :cy="n*33%105" r="1.3"/></g>
  </svg>`
}
