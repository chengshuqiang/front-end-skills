---
skill: ant-design-x
title: Bubble.List
category: 对话容器与消息
names: [Bubble.List]
summary: 承载多条 Bubble 的消息流容器，统一角色配置并自动滚动到底部
---

# `Bubble.List`

> Ant Design X（ant-design-x）· 分类：对话容器与消息
> 返回目录：[index.md](../index.md)

## 用途
消息区的滚动容器。把 `useXChat` 的 `messages` 映射为 `items`，按 `role` 套用统一的头像与站位，并在新内容到达时滚到底部。
它解决的是「一屏多消息」的排版与滚动一致性问题，不负责消息的产生与状态流转。

## 何时使用 / 何时不用
- 用：会话中有多条消息，需要统一的助手/用户头像、站位与间距。
- 用：流式回答持续增长，需要在用户未上翻时自动跟随到底部。
- 用：历史消息分页加载，需要与滚动位置配合。
- 不用：只渲染单条消息时用 `Bubble` 即可，不必为一条数据套容器。
- 不用：几万条以上需要虚拟滚动时，`Bubble.List` 不保证性能，应自研或改造虚拟列表。
- 不用：它不是通用 `List`，非对话类列表请用 antd `List`。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | `{ key, role, content, loading, typing, header, footer }[]` | `key` 必须稳定，用消息 id |
| `roles` | `{ [role]: { placement, avatar, variant } }` | 统一助手/用户站位与头像的唯一入口 |
| `autoScroll` | 新内容到达时自动滚到底部 | 用户手动上翻时应暂停或关闭 |
| `items[].content` | `ReactNode` | 交给 `@ant-design/x-markdown` 渲染 |
| `items[].loading` / `typing` | 由消息 `status` 派生 | 只给最后一条开 `typing` |
| `style` | 容器尺寸，如 `{ height: '100%' }` | 不设高度时 `autoScroll` 无法生效 |

## 使用规范
1. 容器必须位于 `XProvider` 子树内，主题与 `locale` 由其下发，不要在此另包一层 Provider。
2. `items` 由 `useXChat` 的 `messages` 经 `useMemo` 派生，禁止渲染期新建数组导致全列表重渲染。
3. `key` 用消息 `id`，禁止用数组下标：流式插入与重试会错位渲染。
4. 正在流式的消息 `content` 已是累计全量文本，列表侧不再做字符串拼接。
5. 多会话必须按会话 key 分桶：切换会话时用 `key` 重建会话组件，禁止把两个会话的 messages 合并进同一个 `items`。
6. 历史加载时记录滚动位置（比较加载前后的 `scrollHeight`），只在首屏与用户发送后自动滚底。
7. 中断与重试由 `Sender`、`useXAgent` 负责，列表只消费 `status`，不自行改状态。
8. 流式追加时保持 `aria-live="polite"`，避免读屏逐字播报。

## 反例
```tsx
// 错误：下标当 key、每次渲染重建 items，且把两个会话的消息合并
<Bubble.List items={[...sessionA, ...sessionB].map((m, i) => ({ key: i, content: m.message }))} />
```

## 示例
```tsx
import { Bubble } from '@ant-design/x';
import { XMarkdown } from '@ant-design/x-markdown';
import { RobotOutlined, UserOutlined } from '@ant-design/icons';
import { useMemo } from 'react';

type Msg = {
  id: string;
  role: 'user' | 'assistant';
  message: string;
  status: 'local' | 'loading' | 'success' | 'error';
};

const roles = {
  assistant: { placement: 'start' as const, avatar: { icon: <RobotOutlined /> } },
  user: { placement: 'end' as const, avatar: { icon: <UserOutlined /> } },
};

export function ChatList({ messages }: { messages: Msg[] }) {
  const items = useMemo(
    () =>
      messages.map((m) => ({
        key: m.id,
        role: m.role,
        loading: m.status === 'loading' && !m.message,
        typing: m.role === 'assistant' && m.status === 'loading',
        content:
          m.role === 'assistant' ? (
            <XMarkdown content={m.message} streaming={m.status === 'loading'} />
          ) : (
            m.message
          ),
      })),
    [messages],
  );

  return <Bubble.List roles={roles} items={items} autoScroll style={{ height: '100%' }} />;
}
```
