---
name: echarts
title: ECharts
package: echarts
description: Apache ECharts 开发规范与配置索引：line/bar/pie/scatter/graph/tree/sankey/map/heatmap/candlestick 等图表类型的适用数据形态与配置要点、gl/liquidfill/wordcloud/bmap 扩展、grid/polar/geo/dataset/transform/dataZoom/visualMap 等组件键、实例 API（setOption/resize/dispose/dispatchAction/getDataURL）、按需引入与大数据性能。当项目依赖 echarts、需要选图/配图，或排查空白、内存泄漏、resize 错乱时使用。
tags: [charts, visualization, canvas, components]
docs: https://echarts.apache.org/zh/option.html
---


# ECharts 开发规范

## 适用场景
- 项目依赖 `echarts`，需要新建图表或改造既有 `option`。
- 需要按数据形态选图型：趋势、对比、构成、分布、关系、地理、流向。
- 需要确认某个 `option` 键或实例方法怎么用、按什么顺序调用。
- 排查空白图表、图例/tooltip 不显示、切换页面内存上涨、resize 错乱。

## 通用规范
1. **引入**：生产代码走 `echarts/core` + `echarts.use([...])` 按需注册；只有原型/一次性脚本才 `import * as echarts from 'echarts'`（全量包约数 MB）。
2. **注册顺序**：所有 `echarts.use()` 必须在 `init()` 之前执行；组件（`TooltipComponent`、`LegendComponent`、`MarkLineComponent`…）与图表（`LineChart`…）分属两个入口，任何一个漏注册都会静默空白。
3. **类型**：`option` 用 `EChartsOption` / `EChartsCoreOption` 标注，`setOption` 的第二个参数显式写 `{ notMerge }`，不靠 `as any` 绕过。
4. **实例管理**：实例用 `useRef`/`shallowRef` 保存，绝不放进 `useState`/深度响应式对象（会被 Proxy 代理导致性能崩坏）。
5. **生命周期**：`init` → `setOption` →（数据变化）`setOption` → `resize` → 卸载 `dispose`；`dispose` 后不得再调用任何实例方法。
6. **尺寸**：容器必须有确定高度（`height` 不能是 `auto`），`init` 前确认 `clientHeight > 0`；用 `ResizeObserver` 监听容器而不是只监听 `window`。
7. **数据加工**：能声明式就不手写循环——优先 `dataset` + `transform`（`filter`/`sort`/`boxplot`/`ecStat:*`），前端只做展示层映射。
8. **性能**：单系列超过 1 万点开 `large` + `sampling: 'lttb'` 并关动画；高频刷新用 `lazyUpdate: true` 或节流，禁止每次 `setOption` 全量重建。
9. **主题**：`init` 的 `theme` 不可变，切换主题必须 `dispose()` 后重建；自定义主题用 `registerTheme` 在 `init` 之前注册。
10. **SSR / 可访问性**：服务端不出 canvas，用 `echarts/ssr` 渲染 SVG 字符串或仅客户端挂载；面向公众的图表开 `aria.enabled` 提供读屏描述。

## 组件 / API 目录

共 67 个条目，已拆分为 `references/` 下的单文件：**先读 [index.md](index.md) 选型，再按需打开对应文件**，不要一次性读取全部。

| 分类 | 条目数 |
| --- | --- |
| 图表类型：基础（`series.type`） | 11 |
| 图表类型：关系 / 层级 / 地理 | 10 |
| 图表类型：统计 / 金融 | 4 |
| 图表类型：扩展包 | 4 |
| option 组件：坐标系与布局 | 7 |
| option 组件：数据与交互 | 16 |
| 实例 API | 15 |

完整清单与文件映射见 [index.md](index.md)。

## 代码模板

```ts
// 模板 1：按需注册（漏任何一个模块，图表空白且不报错）
import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import {
  GridComponent, LegendComponent, TitleComponent, TooltipComponent,
  DataZoomComponent, DatasetComponent, TransformComponent, MarkLineComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([
  BarChart, LineChart, PieChart,
  GridComponent, LegendComponent, TitleComponent, TooltipComponent,
  DataZoomComponent, DatasetComponent, TransformComponent, MarkLineComponent,
  CanvasRenderer,
]);
```

```tsx
// 模板 2：React 封装——ref 持有实例、容器尺寸驱动 resize、卸载 dispose
import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';

export function useChart(option: echarts.EChartsCoreOption) {
  const domRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);   // 不要放进 state，避免被深度代理

  useEffect(() => {
    if (!domRef.current || domRef.current.clientHeight === 0) return;
    const chart = echarts.init(domRef.current, undefined, { renderer: 'canvas' });
    chartRef.current = chart;

    // 监听容器而不是 window：侧栏折叠、Tab 切换也要跟随
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(domRef.current);

    // 事件只注册一次，handler 用命名函数以便 off
    const handleClick = (params: echarts.ECElementEvent) => console.log(params.dataIndex);
    chart.on('click', handleClick);

    return () => {
      observer.disconnect();
      chart.off('click', handleClick);
      chart.dispose();                                     // 不 dispose 必泄漏
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    // 系列结构变化用 notMerge，避免旧系列残留
    chartRef.current?.setOption(option, { notMerge: true });
  }, [option]);

  return domRef;
}

// 使用：容器必须有确定高度
// <div ref={useChart(option)} style={{ width: '100%', height: 320 }} />
```

## 常见错误对照
| 现象 | 根因 | 正确做法 |
| --- | --- | --- |
| 图表空白且控制台无报错 | `echarts/core` 下漏 `use` 注册图表或组件 | 图表、坐标系、`Tooltip`/`Legend`/`MarkLine` 等全部注册 |
| 图表只有一条细线 / 高度为 0 | 容器 `height: auto`，初始化时尺寸为 0 | 给容器明确高度，`init` 前判断 `clientHeight > 0` |
| 切换页面后内存持续上涨 | 组件卸载未 `dispose` | 清理函数里 `dispose()` 并置空引用 |
| 一次点击触发多次回调 | 每次 `setOption` 后都 `on` 了一次 | 初始化时注册一次，或用 `off` 后重绑 |
| 旧系列残留、数据错乱 | `setOption` 默认 merge | 结构变化时传 `{ notMerge: true }` 或 `{ replaceMerge: ['series'] }` |
| 图例或 tooltip 不显示 | 对应 `LegendComponent`/`TooltipComponent` 未注册 | 补注册；`legend.data` 与 `series.name` 保持一致 |
| 侧栏折叠后图表变形 | 只监听了 window resize | 用 `ResizeObserver` 监听容器并 `resize()` |
| 导出图片是空白 | 容器隐藏时调用 `getDataURL` | 先让容器可见并 `resize`，再导出 |
| 切换主题无效果 | `init` 的 `theme` 创建后不可变 | `dispose()` 后用新主题重建实例 |
| SSR 页面报 `document is not defined` | 服务端执行了 `init` | 仅客户端挂载，或用 `echarts/ssr` 渲染 SVG 字符串 |

## 自检清单
- [ ] 用 `echarts/core` 并注册了所有用到的图表、坐标系与组件
- [ ] 容器有确定高度，`init` 前尺寸不为 0
- [ ] 实例存于 `ref`/`shallowRef`，未进入响应式代理
- [ ] 卸载时 `dispose`，事件用命名 handler 并可 `off`
- [ ] 容器尺寸变化触发 `resize`（`ResizeObserver`）
- [ ] 结构变化用 `notMerge`/`replaceMerge`，追加数据用 `appendData`
- [ ] 大数据开 `large` + `sampling` 并关闭动画
- [ ] 主题切换走"销毁 + 重建"，未改 `init` 后的配置
