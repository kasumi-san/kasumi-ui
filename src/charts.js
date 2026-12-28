import { chart } from './charts/component.js'

export const KLineChart = chart('KLineChart', 'line', '折线图')
export const KAreaChart = chart('KAreaChart', 'area', '面积图')
export const KBarChart = chart('KBarChart', 'bar', '柱状图')
export const KPieChart = chart('KPieChart', 'pie', '饼图')
export const KDonutChart = chart('KDonutChart', 'donut', '环形图')
export const KRadarChart = chart('KRadarChart', 'radar', '雷达图')
export const KSparkline = chart('KSparkline', 'spark', '迷你趋势图')

export default {
  /** 向 Vue 应用注册七个可选图表，无返回值。 */
  install(app) {
    for (const component of [KLineChart, KAreaChart, KBarChart, KPieChart, KDonutChart, KRadarChart, KSparkline]) {
      app.component(component.name, component)
    }
  }
}
