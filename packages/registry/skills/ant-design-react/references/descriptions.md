---
skill: ant-design-react
title: Descriptions
category: 数据展示
names: [Descriptions, Descriptions.Item]
summary: 详情页的字段陈列组件，把标签与值按列对齐展示便于快速扫读
---

# `Descriptions` / `Descriptions.Item`

> 返回目录：[index.md](../index.md)

## 用途
把对象的多个只读字段按列对齐陈列，例如订单详情、用户资料。视觉上是「标签: 值」的网格，可加边框，列数随屏幕宽度自适应。

## 何时使用 / 何时不用
- 用：详情页展示 5 个以上只读字段。
- 用：需要对字段做分组（基本/支付/物流）。
- 用：需要带边框的对齐表格样式（`bordered`）。
- 不用：多行同类数据需要横向对比 → 用 `Table`。
- 不用：字段只有两三个短值 → 直接排版更轻。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | `{ key, label, children, span }[]` | v5.8+ 推荐，替代 `Descriptions.Item` |
| `column` | 列数，可为响应式对象 | `{ xs: 1, sm: 2, md: 3 }` 适配窄屏 |
| `bordered` | 带边框表格样式 | 需配 `size`，否则行高过大 |
| `layout` | `horizontal` / `vertical` | 字段值长时用 `vertical` |
| `size` | `default` / `middle` / `small` | 详情密集时用 `small` |
| `span` | 单字段占几列 | `bordered` 下各字段 `span` 之和需等于 `column` |

## 使用规范
1. 具名导入 `import { Descriptions } from 'antd'`，`Descriptions.Item` 用属性访问。
2. `bordered` 模式下字段 `span` 之和必须与 `column` 对齐，否则末尾会出现空洞格子。
3. 空值统一渲染成 `-`，不要留空白，否则用户无法区分「无数据」与「加载失败」。
4. `column` 用响应式对象，窄屏退回 1~2 列，固定 4 列在小屏会横向溢出。
5. 值里有长文本或表格时改用 `span={column}` 独占一行，避免挤压其他字段。
6. 详情字段超过 12 个时按业务分组为多个 `Descriptions`，单块越长越难扫读。

## 反例
```tsx
// 错误：bordered 下 span 之和与 column 不对齐，出现空白格；空值留白导致误读
<Descriptions bordered column={3} items={[{ key: 'a', label: '名称', children: name, span: 2 }]} />
```

## 示例
```tsx
import { Descriptions, Tag } from 'antd';

type Order = { no: string; amount: number; status: 'paid' | 'unpaid'; buyer: string; remark?: string };

export function OrderDetail({ order }: { order: Order }) {
  return (
    <Descriptions
      bordered
      size="small"
      column={{ xs: 1, sm: 2, md: 3 }}
      items={[
        { key: 'no', label: '订单号', children: order.no },
        { key: 'amount', label: '金额', children: `¥${order.amount.toFixed(2)}` },
        { key: 'status', label: '状态', children: <Tag color={order.status === 'paid' ? 'green' : 'orange'}>{order.status === 'paid' ? '已支付' : '待支付'}</Tag> },
        { key: 'buyer', label: '买家', children: order.buyer || '-' },
        { key: 'remark', label: '备注', span: 2, children: order.remark || '-' },
      ]}
    />
  );
}
```
