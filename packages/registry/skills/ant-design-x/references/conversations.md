---
skill: ant-design-x
title: Conversations
category: 对话容器与消息
names: [Conversations]
summary: 左侧会话列表，受控切换当前会话并挂载重命名、删除等菜单
---

# `Conversations`

> Ant Design X（ant-design-x）· 分类：对话容器与消息
> 返回目录：[index.md](../index.md)

## 用途
对话产品的会话导航区，通常固定在左侧。它负责列出会话、标记当前选中项、承载重命名与删除等菜单操作。
会话与消息的隔离策略由外层决定：每个会话一套 `messages`，本组件只负责切换信号。

## 何时使用 / 何时不用
- 用：产品支持多会话，需要左侧列表切换历史对话。
- 用：会话需要分组（今天/上周）、时间戳或自定义图标。
- 用：需要对单条会话做重命名、删除、置顶等操作，可用 `menu` 挂载。
- 用：手机窄屏需要抽屉式会话导航。
- 不用：单会话或临时问答页面，直接省略，不要为凑布局而加列表。
- 不用：不要用它当路由菜单或通用导航，业务菜单请用 antd `Menu`。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | `{ key, label, group, timestamp, icon, disabled }[]` | `key` 唯一且稳定，用会话 id |
| `activeKey` | 当前选中的会话 key | 受控，必须与页面 state 同源 |
| `onActiveChange` | `(key: string) => void` | 切换会话的唯一入口 |
| `menu` | 项右侧下拉菜单配置，如 `{ items, onClick }` | 菜单 key 与项 key 组合区分 |
| `groupable` | 是否按 `group` 字段分组展示 | 分组顺序由 `group` 值决定 |
| `styles` | 局部样式，如 `styles.item` | 只做布局微调，不改内部 class |

## 使用规范
1. 列表放在 `XProvider` 子树内，配色与文案由 `theme.token`、`locale` 统一。
2. `activeKey` 必须受控，切换只改页面 state，不要在组件内部维护选中值。
3. 每个会话的 `messages` 由 `useXChat` 按 key 分桶：用 `key={activeKey}` 重建会话组件，禁止所有会话共用一个 `messages`。
4. 切换前若正在流式生成，先 `abort()` 当前请求，避免响应写回已切走的会话。
5. 历史消息由后端拉取，切换后先进入加载态再渲染，不要用当前会话的旧列表顶替。
6. 删除会话时同步清理该会话的分桶消息与草稿，并从后端删除，避免残留可切回的幽灵会话。
7. 会话数量多时分页或滚动加载，`items` 用 `useMemo` 派生，避免每次渲染重建。
8. 菜单操作用 `aria-label` 标注，删除类操作需二次确认。

## 反例
```tsx
// 错误：内部自己管选中值，且所有会话共用一份 messages
const [activeKey, setActiveKey] = useState('1');
<Conversations items={items} activeKey={activeKey} onActiveChange={setActiveKey} />
<Bubble.List items={messages.map(toItem)} />   // 切换会话后仍是同一份数据
```

## 示例
```tsx
import { Conversations } from '@ant-design/x';
import { useMemo, useState } from 'react';

type Session = { key: string; label: string; group: '今天' | '更早'; timestamp: number };

export function SessionSidebar({
  sessions,
  onSwitch,
  onDelete,
}: {
  sessions: Session[];
  onSwitch: (key: string) => void;
  onDelete: (key: string) => void;
}) {
  const [activeKey, setActiveKey] = useState(sessions[0]?.key ?? 'default');
  const items = useMemo(
    () => sessions.map((s) => ({ key: s.key, label: s.label, group: s.group, timestamp: s.timestamp })),
    [sessions],
  );

  return (
    <Conversations
      items={items}
      activeKey={activeKey}
      groupable
      onActiveChange={(key) => {
        setActiveKey(key);
        onSwitch(key);        // 上层按 key 重建会话组件，保证 messages 不串
      }}
      menu={(item) => ({
        items: [{ key: 'delete', label: '删除', danger: true }],
        onClick: ({ key }) => key === 'delete' && onDelete(String(item.key)),
      })}
    />
  );
}
```
