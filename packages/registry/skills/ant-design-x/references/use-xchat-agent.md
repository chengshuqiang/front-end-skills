---
skill: ant-design-x
title: useXChat({ agent })
category: 全局与 hooks
names: [useXChat({ agent })]
summary: 只负责消息与会话状态，暴露 messages、onRequest、setMessages、isRequesting
---

# `useXChat({ agent })`

> Ant Design X（ant-design-x）· 分类：全局与 hooks
> 返回目录：[index.md](../index.md)

## 用途
把 `useXAgent` 的请求结果落成一份消息数组，并暴露发起请求、改写消息的入口。
它只管状态，不解析流、不发请求、不渲染。
`messages` 直接喂给 `Bubble.List`，`isRequesting` 直接喂给 `Sender` 的 `loading`。

## 何时使用 / 何时不用
- 用：对话页需要一份可信的消息数组，自动处理流式更新与状态流转。
- 用：需要在历史消息基础上继续追问，并区分用户消息与助手消息。
- 用：需要 `isRequesting` 驱动发送键变停止键。
- 不用：不要手写数组拼接流式片段，中断与重试一定错乱。
- 不用：不要用它存输入框文本、附件列表、当前会话 key，这些属于页面状态。
- 不用：纯展示型 FAQ 页面没有请求过程，用静态数据渲染即可。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `useXChat(options)` | 入参核心是 `{ agent }`，另可给默认消息等配置 | 其余字段以安装版本为准；1.x 位于 `@ant-design/x`，2.x 在 `@ant-design/x-sdk` |
| `messages` | 消息数组，项含 `id`、`message`、`status` | `id` 作列表 key，禁止用下标 |
| `messages[].status` | `'local'` 用户消息 / `'loading'` 生成中 / `'success'` 完成 / `'error'` 失败 | 直接派生 `Bubble` 的 `loading` 与操作可用性 |
| `onRequest(params)` | 发起一轮问答，`params` 至少含 `{ message }` | 由事件回调触发，渲染期调用会造成死循环 |
| `setMessages` | 直接改写整份消息数组 | 加载历史、删除单条、清空会话都走它 |
| `isRequesting` | 当前是否有请求进行中 | 与 `Sender` 的 `loading`、`onCancel` 配套 |

## 使用规范
1. 与 `useXAgent` 在同一页面组件内配对使用，二者生命周期一致。
2. 消息数组只认 hook 的 `messages`，组件内不再 `useState` 复制一份。
3. 多会话按 key 分桶：`<ChatSession key={activeKey} />` 重挂载即可隔离状态，不要共用一个实例。
4. 历史消息用 `setMessages` 一次性灌入，并保持与后端同序，不要边渲染边追加。
5. 重试就是对该问题再次 `onRequest`，重试前先移除失败的那条助手消息。
6. `items` 用 `useMemo` 从 `messages` 派生，且只给最后一条开 `typing`，否则整屏重排。
7. 用户消息先以 `'local'` 入列做乐观渲染，服务端确认后不需要再改内容。
8. 切换会话时不要 `setMessages` 清空旧会话数据，切回来仍需可见。

## 反例
```tsx
// 错误：流式片段自己拼进 state，且渲染期直接调 onRequest
const [list, setList] = useState<string[]>([]);
onUpdate={(chunk) => setList((prev) => [...prev, chunk])}
{isRequesting || onRequest({ message: draft })}
```

## 示例
```tsx
import { Bubble, Sender, useXAgent, useXChat } from '@ant-design/x';
import { XMarkdown } from '@ant-design/x-markdown';
import { useMemo, useState, type RefObject } from 'react';

export function ChatSession({ abortRef }: { abortRef: RefObject<AbortController | null> }) {
  const [text, setText] = useState('');
  const agent = useXAgent({
    request: async ({ message }, { onUpdate, onSuccess, onError }) => {
      try {
        onSuccess(`收到：${message}`); // 示例占位，真实实现见 useXAgent 页
      } catch (error) {
        onError(error as Error);
      }
    },
  });
  const { messages, onRequest, setMessages, isRequesting } = useXChat({ agent });

  const items = useMemo(
    () =>
      messages.map(({ id, message, status }, index) => ({
        key: id,
        role: status === 'local' ? 'user' : 'assistant',
        loading: status === 'loading',
        typing: status === 'loading' && index === messages.length - 1,
        content:
          status === 'local' ? (
            String(message)
          ) : (
            <XMarkdown content={String(message ?? '')} streaming={status === 'loading'} />
          ),
      })),
    [messages],
  );

  return (
    <>
      <Bubble.List autoScroll items={items} />
      <Sender
        value={text}
        onChange={setText}
        loading={isRequesting}
        onSubmit={(value) => {
          if (!value.trim() || isRequesting) return;
          onRequest({ message: value.trim() });
          setText('');
        }}
        onCancel={() => abortRef.current?.abort()}
      />
      <button type="button" onClick={() => setMessages([])}>
        清空当前会话
      </button>
    </>
  );
}
```
