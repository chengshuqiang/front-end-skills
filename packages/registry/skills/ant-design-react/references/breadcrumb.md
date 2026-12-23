---
skill: ant-design-react
title: Breadcrumb
category: 导航
names: [Breadcrumb]
summary: 层级路径导航，展示当前位置与上级入口，适用于三级及以上页面
---

# `Breadcrumb`

> 返回目录：[index.md](../index.md)

## 用途
展示当前页面在站点层级中的位置，并提供返回上级的快捷入口，例如「首页 / 订单管理 / 订单详情」。视觉上是斜杠分隔的一行小字链接，末项为当前页且不可点。

## 何时使用 / 何时不用
- 用：页面层级达到三级及以上，需要让用户知道自己在哪。
- 用：详情页需要返回列表页的快捷入口。
- 用：需要与路由参数联动生成路径（带上列表页的筛选状态）。
- 不用：只有一级的页面 → 不显示面包屑。
- 不用：并列关系的视图切换 → 用 `Tabs` 或 `Segmented`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | `{ title, href, menu }[]` | v5 唯一写法，替代 `Breadcrumb.Item` |
| `itemRender` | 自定义渲染 `(item, params, items, paths)` | 用于接入路由 `Link` |
| `separator` | 分隔符 | 默认 `/`，可用图标节点 |
| `items[].menu` | 该项的下拉菜单 | 同级页面较多时用下拉收纳 |

## 使用规范
1. 具名导入 `import { Breadcrumb } from 'antd'`，v5 用 `items`，`Breadcrumb.Item` 已不推荐。
2. 最后一项不加 `href`，它是当前页；给了链接会让用户误以为能点。
3. `items` 用 `useMemo` 从路由参数派生，避免渲染期重建导致 `menu` 频繁重挂。
4. 返回列表页时带上原筛选条件（如 `?status=paid`），否则用户回到全量列表要重新筛。
5. 层级控制在 4 层以内，更深的层级中间项改用 `items[].menu` 折叠。
6. 首项固定为「首页」且可点，长路径在窄屏用省略样式，不要横向滚动。

## 反例
```tsx
// 错误：最后一项也给了 href（当前页不该可点）；返回列表页时丢掉筛选参数
<Breadcrumb items={[{ title: '订单' }, { title: '详情', href: '/orders' }]} />
```

## 示例
```tsx
import { Breadcrumb } from 'antd';
import { Link } from 'react-router-dom';

export function OrderCrumb({ orderNo, keepQuery }: { orderNo: string; keepQuery: string }) {
  return (
    <Breadcrumb
      items={[
        { title: <Link to="/">首页</Link> },
        { title: <Link to={`/orders?${keepQuery}`}>订单管理</Link> },
        { title: orderNo },
      ]}
    />
  );
}
```
