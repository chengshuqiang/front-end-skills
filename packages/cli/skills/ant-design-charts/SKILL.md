---
name: ant-design-charts
title: Ant Design Charts
package: "@ant-design/charts"
description: 使用 @ant-design/charts / @ant-design/plots 声明式绘图表：G2 5.x 配置写法、Line/Column/Pie/Area 模板、响应式自适应、主题与多图表联动、大数据性能。当项目依赖 @ant-design/charts、@ant-design/plots 或需要 React 图表方案时使用。
tags: [charts, react, visualization]
docs: https://ant-design-charts.antgroup.com/
---

# Ant Design Charts 开发规范

## 版本认知（重要）

- `@ant-design/charts` 是聚合包（含 plots/graphs/maps 等），体积大；**只需统计图表时优先 `@ant-design/plots`**。
- 2.x 基于 G2 5.x，配置项与 1.x（G2Plot）**不兼容**：`xField/yField` 的语义与 `axis`、`scale` 写法都不同，先确认版本。
- 图表组件必须由容器给定宽高或响应式尺寸；`autoFit` 需父容器有高度。

## 基础用法

```tsx
import { Line } from '@ant-design/charts';

const config = {
  data,
  xField: 'date',
  yField: 'value',
  colorField: 'type',          // G2 5.x：分系列用 colorField，不是 seriesField
  smooth: true,
  point: { size: 2, shape: 'circle' },
  axis: { x: { labelAutoRotate: true }, y: { title: '销售额' } },
  tooltip: { title: 'date' },
  animate: { enter: { type: 'growInX' } },
};

export function TrendChart() {
  return (
    <div style={{ height: 320 }}>
      <Line {...config} />
    </div>
  );
}
```

## 常见图表

```tsx
// 柱状图：分组/堆叠
<Column data={data} xField="month" yField="amount" colorField="region" stack />
// 饼图：内嵌标签
<Pie data={data} angleField="value" colorField="name" innerRadius={0.6} label={{ text: 'name', position: 'outside' }} />
// 面积图：渐变
<Area data={data} xField="date" yField="value" style={{ fill: 'linear-gradient(-90deg, white 0%, #1677ff 100%)' }} />
```

## 核心约定

1. **数据格式统一**：`{ [维度]: string, [指标]: number, [系列]: string }[]`，避免传入已格式化的字符串数字。
2. **主题**：`ConfigProvider`（antd）不会自动作用于图表；在图表上用 `theme={{ type: 'classicDark' }}` 或 G2 主题注册。
3. **联动**：多图表联动通过共享 `Chart` 事件（`onEvent` 读取 `filter`）实现，不要用 DOM 手写同步。
4. **自适应**：容器尺寸变化由 `autoFit` 处理；若图表在弹窗/抽屉中打开，需在**显示后再渲染**或调用 `chartRef.current?.forceFit()`。
5. **性能**：>1 万点开启 `data` 聚合（`transform: [{ type: 'binX' }]`）或关闭动画 `animate: false`；避免在 render 中每次新建 config 对象（用 `useMemo`）。
6. **SSR**：图表依赖 canvas/DOM，仅在客户端渲染（`dynamic import` + `ssr: false`）。

## 易错点

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 图表尺寸为 0 | 父容器无高度 | 容器显式高度或 flex 拉伸 |
| 系列不分组 | 用 1.x 的 `seriesField` | 2.x 改 `colorField` |
| 轴标题不显示 | 1.x `xAxis/yAxis` 写法 | 2.x 用 `axis: { x: {...}, y: {...} }` |
| 弹窗内空白 | 渲染时容器隐藏 | 打开后渲染 / `forceFit()` |
| 每次交互整页重渲染 | config 内联且数据引用变化 | `useMemo` 缓存 config 与 data |

## 自检清单

- [ ] 确认使用 1.x 还是 2.x 配置 API
- [ ] 只装需要的包（plots vs charts）
- [ ] 容器有确定高度且自适应生效
- [ ] 大数据加了聚合/关闭动画
- [ ] config 与数据做了 memo 化
