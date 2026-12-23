---
skill: antd-mobile
title: List
category: 布局
names: [List, List.Item]
summary: 移动端最常用的行列表，用 prefix、description、extra、arrow 表达行内信息
---

# `List` / `List.Item`

> 返回目录：[index.md](../index.md)

## 用途
移动端页面的基础结构单元：设置项、订单、通讯录、表单条目几乎都长成「左侧标题 + 右侧值 + 箭头」。`List` 提供统一的行高、行分隔线、分组标题，`List.Item` 用 `prefix`、`description`、`extra`、`arrow` 四个插槽覆盖绝大多数行场景。配合 `PullToRefresh`、`InfiniteScroll`、`SwipeAction` 构成标准列表页。

## 何时使用 / 何时不用
- 用：设置页、个人中心等一行一个条目的页面结构。
- 用：数据流列表（订单、消息、待办），行内需要副文案与右侧状态值。
- 用：分组展示（`header` 分组标题），多组之间用 `mode="card"` 拉开距离。
- 用：需要滑动操作的行，外层套 `SwipeAction`。
- 不用：内容是多列图文混排的卡片，改用 `Card`。
- 不用：等宽入口宫格，改用 `Grid`。
- 不用：桌面端 `antd` 的 `Table` / `Descriptions` 思维直接套 `List`，它不支持列合并与排序。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `List` `header` / `footer` | 分组标题与分组说明 | 标题要短，做分组语义而非装饰 |
| `List` `mode` | `default` / `card` | `card` 用于多组列表之间需要视觉区隔时 |
| `List.Item` `prefix` | 行首图标或头像 | 常传图标节点或 `Avatar` |
| `List.Item` `description` | 标题下方的副文案 | 放不进标题的信息放这里，不要堆在标题里 |
| `List.Item` `extra` | 行尾值或操作 | 常放状态文案、开关、数值 |
| `List.Item` `arrow` | 是否显示右箭头 | 有 `onClick` 跳转时必须开启 |
| `List.Item` `clickable` | 是否可点击态 | 只给 `onClick` 不给它会按下无反馈 |
| `List.Item` `onClick` | 行点击 | 同一行不要绑定多个跳转逻辑 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则行分隔线、行高与 `prefix` 间距全部异常。
2. 长列表必须配合 `InfiniteScroll` 增量加载，禁止一次性渲染几百行；超长列表（500+）改用虚拟滚动。
3. `onClick` 与 `arrow` / `clickable` 要成组出现，只有 `onClick` 会让用户感知不到可点。
4. 行内图片用 `Image` 并开 `lazy`，头像用 `Avatar` 保证兜底与裁切。
5. 行内不要放多个按钮，次要操作交给 `SwipeAction` 或行尾 `extra` 放一个「查看」。
6. 列表页外层用 `PullToRefresh` 包住整个 `List`，下拉区必须包含列表本身，否则手势失效。
7. 点击区域要覆盖整行（`onClick` 绑在 `List.Item`），不要在标题文字上绑小点击区，移动端误触率高。
8. `mode="card"` 自带左右留白，外层不要再加 `padding`，否则卡片会被挤窄。

## 反例
```tsx
// 错误：有 onClick 却没开 arrow/clickable，用户不知道可点；一次性渲染全部数据
<List>
  {allOrders.map((o) => (
    <List.Item key={o.id} onClick={() => go(o.id)}>{o.title}</List.Item>
  ))}
</List>
```

## 示例
```tsx
import { InfiniteScroll, List, PullToRefresh, Toast } from 'antd-mobile';
import { useState } from 'react';

interface Order { id: string; title: string; time: string; status: string }

export function OrderList() {
  const [list, setList] = useState<Order[]>([]);
  const [hasMore, setHasMore] = useState(true);

  async function loadMore() {
    const res = await api.orders({ cursor: list.at(-1)?.id });
    setList((prev) => [...prev, ...res.items]);
    setHasMore(res.hasMore);   // 到底必须置 false，否则重复请求
  }

  return (
    <PullToRefresh onRefresh={async () => { setList([]); setHasMore(true); await loadMore(); }}>
      <List header="我的订单">
        {list.map((item) => (
          <List.Item
            key={item.id}
            description={item.time}
            extra={item.status}
            arrow
            clickable
            onClick={() => Toast.show({ content: `打开 ${item.id}`, duration: 1500 })}
          >
            {item.title}
          </List.Item>
        ))}
      </List>
      <InfiniteScroll loadMore={loadMore} hasMore={hasMore} />
    </PullToRefresh>
  );
}
```
