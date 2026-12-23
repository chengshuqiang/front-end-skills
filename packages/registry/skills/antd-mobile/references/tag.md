---
skill: antd-mobile
title: Tag
category: 数据展示
names: [Tag]
summary: 业务状态标签，颜色语义必须与全站统一并与状态一一绑定
---

# `Tag`

> 返回目录：[index.md](../index.md)

## 用途
用小色块表达业务状态或属性标签：订单状态（待付款 / 已完成）、商品属性（自营、包邮）、内容分类。它承担「一眼识别状态」的职责，因此颜色与状态的映射必须全站唯一。`fill` 控制实心或描边，用于区分状态的重要程度。

## 何时使用 / 何时不用
- 用：表格 / 列表中的状态列，用不同颜色区分处理阶段。
- 用：商品、内容的多属性标注（自营、包邮、7 天无理由）。
- 用：筛选项被选中的回显（配合 `onClick` 可移除）。
- 不用：未读数量提示，改用 `Badge`。
- 不用：可点击的选项选择（多选标签），改用 `Selector`。
- 不用：承载长文案说明，超过 6 个字符会换行或撑宽布局。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `color` | `default` / `primary` / `success` / `warning` / `danger` 或色值 | 必须与业务状态语义绑定，不要按视觉喜好选色 |
| `fill` | `solid` / `outline` | 主状态用 `solid`，次要属性用 `outline` |
| `round` | 是否圆角胶囊 | 属性标签用圆角，状态标签保持默认直角更稳重 |
| `onClick` | 点击回调 | 可移除标签要配清晰的移除图标或文案 |
| `children` | 标签内容 | 控制在 6 个汉字以内 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则标签的背景色与内边距变量不生效，颜色会显示异常。
2. 建立统一的「状态 → 颜色」映射表并在全站复用，禁止同一个状态在不同页面用不同颜色。
3. 自定义色值要走 `ConfigProvider` 的 `--adm-color-*` 变量，不要写死十六进制颜色。
4. 一个列表行内标签不超过 3 个，超过只保留最重要的 2 个并加「+1」。
5. 标签文案要短，中文字符 ≤6，超过时换行会破坏行高，需配合 `Ellipsis` 或省略。
6. 可点击的标签要保证点击区域有足够内边距（内部已有，但自定义 `style` 时别压掉），并给出按下反馈。
7. 不要用 `Tag` 承载金额、日期等动态数值，数值变化会让标签宽度跳动。

## 反例
```tsx
// 错误：同一状态在不同页面用不同颜色；标签内写长文案撑坏布局
<Tag color={order.status === 1 ? 'warning' : 'success'}>{order.statusText}</Tag>
```

## 示例
```tsx
import { List, Tag } from 'antd-mobile';

type OrderStatus = 'pending' | 'paid' | 'shipped' | 'done';

// 状态与颜色的唯一映射，全站复用
const STATUS_MAP: Record<OrderStatus, { text: string; color: string }> = {
  pending: { text: '待付款', color: 'warning' },
  paid: { text: '待发货', color: 'primary' },
  shipped: { text: '已发货', color: 'primary' },
  done: { text: '已完成', color: 'success' },
};

export function OrderRow({ id, status, title }: { id: string; status: OrderStatus; title: string }) {
  const meta = STATUS_MAP[status];
  return (
    <List.Item
      key={id}
      extra={<Tag color={meta.color} fill="solid">{meta.text}</Tag>}
      description={title}
      arrow
    >
      {id}
    </List.Item>
  );
}
```
