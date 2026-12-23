---
skill: ant-design-react
title: List
category: 数据展示
names: [List]
summary: 轻量的列表渲染容器，用于消息流、日志与卡片式条目的统一布局
---

# `List`

> 返回目录：[index.md](../index.md)

## 用途
以纵向条目陈列一组数据，例如消息流、操作日志、成员列表。视觉上是分隔线间隔的条目块，每项可带头像、标题、描述与操作区，也可切换成栅格排列。

## 何时使用 / 何时不用
- 用：条目字段少、以文本与头像为主，不需要横向对比。
- 用：需要自定义条目结构（图文混排、操作按钮）。
- 用：需要栅格排列的卡片列表（`grid`）。
- 不用：字段多且需要排序筛选 → 用 `Table`。
- 不用：条目是层级结构 → 用 `Tree` 或 `Collapse`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `dataSource` | 数据数组 | 每项需有稳定唯一 id 供 `key` 使用 |
| `renderItem` | `(item, index) => ReactNode` | 返回的元素必须带 `key` |
| `pagination` | 分页配置或 `false` | 前端分页给 `pageSize` 即可 |
| `grid` | 栅格配置 `{ gutter, column }` | 与 `itemLayout` 互斥 |
| `loading` | 加载态 | 为 true 时用骨架/`Spin` 占位 |
| `List.Item.Meta` | 头像 + 标题 + 描述 | 结构统一时优先用它而非手写 |

## 使用规范
1. 具名导入 `import { List } from 'antd'`，`List.Item`、`List.Item.Meta` 用属性访问。
2. `renderItem` 返回的根元素要带 `key`（用业务 id），否则重排时状态错位、控制台告警。
3. `dataSource` 为空时不要返回 `null`，交给 `List` 的空态或自己渲染 `Empty`，避免布局塌陷。
4. 长列表用 `pagination` 或虚拟滚动，不要一次渲染上千条 DOM。
5. 条目内有独立操作按钮时，阻止事件冒泡到整行的点击跳转，否则会误跳详情。
6. `grid` 与 `itemLayout="vertical"` 不要叠加使用，栅格下条目高度不一致会错行。

## 反例
```tsx
// 错误：renderItem 返回的元素没有 key；条目内删除按钮未阻止冒泡，点删除顺带跳转详情
<List dataSource={rows} renderItem={(r) => <List.Item onClick={goDetail}>{r.title}</List.Item>} />
```

## 示例
```tsx
import { Avatar, List } from 'antd';

type Log = { id: string; user: string; action: string; at: string };

export function ActionLog({ logs, loading }: { logs: Log[]; loading: boolean }) {
  return (
    <List
      loading={loading}
      dataSource={logs}
      pagination={{ pageSize: 10, hideOnSinglePage: true }}
      renderItem={(item) => (
        <List.Item key={item.id} extra={item.at}>
          <List.Item.Meta
            avatar={<Avatar>{item.user.slice(0, 1)}</Avatar>}
            title={item.user}
            description={item.action}
          />
        </List.Item>
      )}
    />
  );
}
```
