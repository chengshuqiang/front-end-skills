---
skill: ant-design-x-markdown
title: 历史消息渲染策略
category: 核心渲染与流式
names: [历史消息渲染策略]
summary: 历史消息关闭流式并按需渲染，避免长会话全量重解析导致越用越卡
---

# `历史消息渲染策略`

> 返回目录：[index.md](../index.md)

## 用途

处理"会话越长越卡"的问题。核心是把已结束的消息与正在生成的消息区别对待：历史消息关闭流式、按内容做记忆化、只在需要时渲染，从而让每帧的重解析成本与历史长度脱钩。同时也负责切换会话时不出现正文错位与状态串台。

## 何时使用 / 何时不用

**用**
- 单会话消息数可能超过 20 条、或存在超长 Markdown 回答的对话页。
- 提供历史会话切换、消息分页加载的产品。
- 需要折叠超长历史正文、点击展开的场景。

**不用**
- 只有一两条消息的轻量问答或弹窗。
- 消息结构简单（纯文本短句）、渲染成本可忽略的场景。
- 已经完全由虚拟列表库接管渲染与回收时，不要在其内部再手动裁剪。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `streaming` | 历史消息固定 `false` | 已结束的消息不要保留 `true` |
| 列表 `key` | 消息 id | 禁止用数组下标，切会话会复用错误实例 |
| 记忆化组件 | `memo` + 原始类型 props | 不要传每次新建的对象/函数 |
| 虚拟化 | 只渲染可视区附近消息 | 需固定或可测量行高 |
| 分页加载 | 历史消息分批拉取 | 与滚动位置锚定配合 |
| 折叠阈值 | 超过 N 字折叠 | 展开后再完整解析 |

## 使用规范

1. 已结束的消息一律 `streaming={false}`；给历史消息也开流式会让每帧做全量重解析，这是长会话卡顿的第一大原因。
2. 单条消息组件用 `memo` 包住，props 只传 `id` / `content` / `status` 这类原始值；传入新对象或内联回调会让记忆化完全失效。
3. 列表 `key` 用消息 id；用下标在切换会话时会复用上一条会话的组件实例，出现"旧消息里残留新内容"的错位。
4. 超长会话走虚拟化或历史分页，只渲染可视区附近的消息，不要让全部历史同时挂载。
5. 已结束的消息不再订阅流；中止请求时要把该消息的流式开关同步关掉。
6. 超长正文先折叠，展开时再完整解析，避免首屏渲染多条万字消息。
7. 外层不要再叠多层 `memo` 却每次传入新的 `components` 对象——映射引用不稳定时，任何记忆化都形同虚设。

## 反例

```tsx
// 错误：下标作 key，历史消息仍开流式，且每条都传新对象
{messages.map((m, i) => (
  <XMarkdown
    key={i}
    content={m.content}
    streaming
    components={{ code: (p) => <CodeBlock {...p} /> }}
  />
))}
```

## 示例

```tsx
import { XMarkdown } from '@ant-design/x-markdown';
import { memo } from 'react';

interface Msg {
  id: string;
  content: string;
  status: 'loading' | 'done' | 'error';
}

// memo + 原始类型 props：内容不变就不重新解析
const HistoryItem = memo(function HistoryItem({ content }: { content: string }) {
  return <XMarkdown content={content} streaming={false} components={mdComponents} />;
});

export function MessageList({ messages }: { messages: Msg[] }) {
  const lastIndex = messages.length - 1;

  return (
    <div className="msg-list">
      {messages.map((msg, index) => (
        <div key={msg.id} className="msg-item">
          {index === lastIndex && msg.status === 'loading' ? (
            // 只有最后一条生成中的消息需要流式容错
            <XMarkdown content={msg.content} streaming components={mdComponents} />
          ) : (
            <HistoryItem content={msg.content} />
          )}
        </div>
      ))}
    </div>
  );
}
```
