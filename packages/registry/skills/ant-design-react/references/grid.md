---
skill: ant-design-react
title: Grid
category: 通用与布局
names: [Grid, Row, Col]
summary: 24 栅格布局系统，用行列与断点在响应式页面中组织内容区块
---

# `Grid` / `Row` / `Col`

> 返回目录：[index.md](../index.md)

## 用途
用 24 栅格把内容按比例分列，并通过断点在不同屏幕宽度下切换列宽，例如表单两列、卡片三列。视觉上是行内等分或不等分的列容器，列之间有 gutter 间距。

## 何时使用 / 何时不用
- 用：需要按比例分列（左 8 / 右 16）。
- 用：需要在不同断点下改变列数（手机 1 列、桌面 3 列）。
- 用：需要统一的横向/纵向间距（`gutter`）。
- 不用：只是一行元素的等距排列 → 用 `Space` 或 `Flex`。
- 不用：两栏需要拖拽调宽 → 用 `Splitter`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `Row` 的 `gutter` | 间距，数字或 `[水平, 垂直]` | 数组形式才能同时控制纵向间距 |
| `Col` 的 `span` | 占几列（0~24） | 同行 `span` 之和不要超过 24 |
| `Col` 的响应式对象 | `{ xs, sm, md, lg, xl, xxl }` | 覆盖 `span`，优先级更高 |
| `Col` 的 `offset` | 左侧偏移列数 | 与 `span` 之和需 ≤ 24 |
| `Row` 的 `justify` / `align` | 主轴与交叉轴对齐 | 与 `Flex` 语义一致 |
| `Col` 的 `flex` | 自定义 flex 值 | 优先于 `span`，混用易失控 |

## 使用规范
1. 具名导入 `import { Row, Col } from 'antd'`，`Grid.useBreakpoint()` 可在 JS 中读断点。
2. 纵向间距必须用数组 `gutter={[16, 16]}`，只给数字时换行后的行之间会贴在一起。
3. 响应式对象要与 `span` 配合：写 `span={24}` 再叠 `md={8}`，窄屏才有兜底列宽。
4. 嵌套 `Row` 会引入负 margin，父级若有背景或边框需自行处理左右溢出。
5. 表格与表单的列宽优先用组件自身配置，用栅格硬套会破坏其自适应。
6. 不要用栅格做纯间距（空 `Col`），间距用 `Space` 或 `Flex` 的 `gap`。

## 反例
```tsx
// 错误：gutter 只给数字导致换行后纵向无间距；响应式只写 md，窄屏没有兜底
<Row gutter={16}><Col md={8}>A</Col><Col md={8}>B</Col><Col md={8}>C</Col></Row>
```

## 示例
```tsx
import { Card, Col, Row } from 'antd';

export function MetricGrid({ items }: { items: { id: string; title: string; value: string }[] }) {
  return (
    <Row gutter={[16, 16]}>
      {items.map((item) => (
        <Col key={item.id} span={24} sm={12} lg={8} xl={6}>
          <Card size="small" title={item.title}>
            {item.value}
          </Card>
        </Col>
      ))}
    </Row>
  );
}
```
