---
name: echarts
title: ECharts
package: echarts
description: Apache ECharts 图表开发规范：按需引入、实例初始化与销毁、响应式 resize、大数据量优化、主题与自定义 tooltip、常见图表配置模板。当项目依赖 echarts、需要折线/柱状/饼图/地图，或排查图表不显示、内存泄漏、尺寸错乱时使用。
tags: [charts, visualization, canvas]
docs: https://echarts.apache.org/zh/index.html
---

# ECharts 开发规范

## 按需引入（首选）

```ts
// 只注册用到的图表与组件，体积可从 ~1MB 降到 ~200KB
import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import {
  GridComponent, LegendComponent, TitleComponent, TooltipComponent, DataZoomComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([
  BarChart, LineChart, PieChart,
  GridComponent, LegendComponent, TitleComponent, TooltipComponent, DataZoomComponent,
  CanvasRenderer,
]);
```

> 使用 `echarts/core` 后，**必须** `echarts.use([...])` 注册所需模块，否则图表空白且无报错。

## 组件封装（Vue 示例，React 同理）

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue';
import { useElementSize } from '@vueuse/core';

const props = defineProps<{ option: echarts.EChartsCoreOption }>();
const el = useTemplateRef<HTMLDivElement>('el');
const chart = shallowRef<echarts.ECharts>();   // 用 shallowRef，避免深度响应式代理实例
const { width, height } = useElementSize(el);

onMounted(() => {
  if (!el.value) return;
  chart.value = echarts.init(el.value, undefined, { renderer: 'canvas' });
  chart.value.setOption(props.option);
});

watch(() => props.option, (option) => {
  // notMerge=true：结构变化时避免残留旧系列
  chart.value?.setOption(option, { notMerge: true });
}, { deep: true });

watch([width, height], () => chart.value?.resize());
onBeforeUnmount(() => {
  chart.value?.dispose();   // 必须 dispose，否则实例与事件泄漏
  chart.value = undefined;
});
</script>

<template><div ref="el" class="chart" /></template>

<style scoped>
.chart { width: 100%; height: 320px; }
</style>
```

## 关键约定

1. **容器必须有确定高度**，`height: 100%` 在父级无高度时会渲染为 0；初始化前确认 `clientHeight > 0`。
2. **实例放 `shallowRef` / `useRef`**，不要放进深度响应式对象（会代理整个实例，性能骤降）。
3. **resize 用 `ResizeObserver`（或 VueUse `useElementSize`）**，不要只监听 `window.resize`（侧边栏折叠不会触发）。
4. **`setOption` 语义**：局部更新用默认 merge；切换图表类型/系列数量变化用 `{ notMerge: true }`；追加数据用 `appendData`（大数据）。
5. **主题切换**：`echarts.init(el, 'dark')` 后主题不可改，需 `dispose()` 重建。
6. **SSR / 服务端渲染**：`echarts` 依赖 DOM，只能在客户端执行，或用 `echarts/ssr` 的 SVG 字符串渲染。
7. **大数据量**：>5 万点开启 `large: true`、`sampling: 'lttb'`、关闭动画 `animation: false`。

## 常用配置片段

```ts
// 折线图（平滑 + 区域渐变 + 自适应 y 轴）
{
  tooltip: { trigger: 'axis' },
  grid: { left: 16, right: 24, top: 32, bottom: 8, containLabel: true },
  xAxis: { type: 'category', boundaryGap: false, data: dates },
  yAxis: { type: 'value', scale: true },
  series: [{
    type: 'line', smooth: true, showSymbol: false,
    data: values,
    areaStyle: { opacity: 0.15 },
    lineStyle: { width: 2 },
  }],
}
```

```ts
// 大数据性能选项
series: [{ type: 'line', large: true, sampling: 'lttb', animation: false, data: bigData }]
```

## 易错点

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 图表空白 | 未 `echarts.use()` 注册模块 / 容器高度 0 | 检查注册与容器尺寸 |
| 切页后内存上涨 | 未 `dispose()` | 组件卸载时 dispose |
| 点击事件重复触发 | 每次更新都 `on('click')` | 只注册一次，或 `off` 后再 `on` |
| 图例/提示框不显示 | `tooltip`/`legend` 组件未注册 | 加入 `echarts.use` 列表 |
| resize 后模糊 | 用了 CSS `transform: scale` | 用真实尺寸 resize，devicePixelRatio 默认已处理 |

## 自检清单

- [ ] 按需注册了所有用到的图表与组件
- [ ] 容器有明确高度
- [ ] 实例 shallowRef/deep 隔离，卸载时 dispose
- [ ] 尺寸变化时 resize（含容器变化，不只窗口）
- [ ] 大数据量启用了 large/sampling 并关闭动画
