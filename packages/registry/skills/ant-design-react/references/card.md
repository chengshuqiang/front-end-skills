---
skill: ant-design-react
title: Card
category: 数据展示
names: [Card]
summary: 内容分组容器，用标题栏与间距把相关信息聚合成一块独立卡片
---

# `Card`

> 返回目录：[index.md](../index.md)

## 用途
把相关信息聚合成一块带边界与内边距的容器，例如指标卡、详情区块、图文条目。视觉上是白底圆角卡片，可选标题栏、右上角操作区与底部动作栏。

## 何时使用 / 何时不用
- 用：页面需要按主题分区（基本信息 / 配置 / 日志）。
- 用：栅格里放置可点击的条目（`hoverable`）。
- 用：需要在区块右上角放操作（刷新、编辑）。
- 不用：只是页面纵向分块 → 用 `Divider` 或间距即可。
- 不用：本身是数据列表 → 用 `List` 或 `Table`，不要用卡片包表格。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `title` / `extra` | 标题与右上角操作 | `extra` 只放一个主操作或图标 |
| `variant`（旧 `bordered`） | `outlined` / `borderless` | v5.24 起用 `variant` 替代 `bordered` |
| `loading` | 骨架加载态 | 为 true 时渲染 `Skeleton` 占位 |
| `cover` | 顶部封面节点（图片） | 图片需固定宽高比避免抖动 |
| `actions` | 底部操作栏节点数组 | 只放图标或短链接 |
| `styles.body` / `bodyStyle` | 覆盖内边距 | 内嵌表格时设 `padding: 0` |

## 使用规范
1. 具名导入 `import { Card } from 'antd'`，`Card.Meta`、`Card.Grid` 用属性访问。
2. 内嵌 `Table` 时把 `styles.body` 的 `padding` 置 0，否则表格左右各多出一段留白。
3. 卡片标题不要重复页面标题，长度控制在一行，超长用 `Typography.Text` 省略。
4. `hoverable` 只加在整卡可点击时，否则悬停阴影会给用户错误暗示。
5. `actions` 里不要放带文字的按钮，窄卡片会换行；需要文字就用底部 `footer`。
6. 卡片层级不要超过两层嵌套，深层嵌套改用 `Collapse` 或 `Tabs` 分区。

## 反例
```tsx
// 错误：卡片里直接嵌 Table 却没去掉内边距；整卡不可点击却加了 hoverable
<Card hoverable><Table dataSource={rows} columns={cols} /></Card>
```

## 示例
```tsx
import { Card, Statistic, Tag } from 'antd';

type Metric = { title: string; value: number; delta: number };

export function MetricCard({ metric, onRefresh }: { metric: Metric; onRefresh: () => void }) {
  const up = metric.delta >= 0;
  return (
    <Card
      title={metric.title}
      extra={<a onClick={onRefresh}>刷新</a>}
      actions={[<span key="d">同比</span>, <span key="w">环比</span>]}
    >
      <Statistic value={metric.value} precision={2} />
      <Tag color={up ? 'green' : 'red'} style={{ marginTop: 8 }}>
        {up ? '+' : ''}{metric.delta}%
      </Tag>
    </Card>
  );
}
```
