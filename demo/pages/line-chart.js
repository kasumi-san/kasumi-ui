import { variant } from '../sections.js'

export default [
  variant('一周访问与注册', `
  <k-line-chart title="本周流量" smooth :categories="['周一','周二','周三','周四','周五']"
    :series="[{name:'访问量',data:[120,230,180,350,420]},{name:'注册量',data:[30,60,null,90,120]}]"/>`),
  variant('断点与独立样本', `
  <k-switch v-model="value">跨缺失连接</k-switch>
  <k-line-chart :connect-nulls="value" :categories="[1,2,3,4,5]" :series="[{name:'得分',data:[3,5,null,4,null]}]"/>`, false)
]
