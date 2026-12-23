---
skill: ant-design-x-markdown
title: useXChat
category: 集成
names: [useXChat]
summary: 把 useXChat 的消息状态映射到 XMarkdown 的 content 与 streaming
---

# `useXChat`

> 返回目录：[index.md](../index.md)

## 用途

`useXChat` 管理消息数组与请求状态，`XMarkdown` 只负责渲染正文，两者的接缝是 `status` 与 `message` 两个字段。接错了就会出现"已结束的消息还在流式""半截表格永远收不了尾""message 是对象时渲染直接报错"这类问题。

## 何时使用 / 何时不用

**用**
- 对话页需要统一管理消息列表、请求状态与中止。
- 需要区分历史消息与正在生成的消息。
- 需要在错误态渲染业务错误组件而不是 Markdown。

**不用**
- 消息状态由自研 store 管理：直接把 `status` 映射到 `streaming` 即可，不必引入。
- 单轮问答、无消息列表：一个局部状态足够。
- 只需要渲染一段静态 Markdown：与本 hook 无关。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `messages` | 消息数组，每项含 `id`、`status`、`message` | 列表 `key` 用 `id` |
| `status` | 生成中 / 成功 / 失败等枚举 | 取值以安装版本为准 |
| `message` | 消息内容，可能不是字符串 | 用 `String(... ?? '')` 兜底 |
| `onRequest` | 发起请求 | 不要在渲染期调用 |
| `abort` | 中止当前请求 | 中止后同步把状态归位 |
| `streaming` 绑定 | `status === 'loading'` 且为最后一条 | 历史消息恒为 `false` |

## 使用规范

1. `streaming` 必须与 `status` 严格一致，且只有最后一条生成中的消息为真；不一致会残留半截表格与未闭合代码块。
2. `content` 用 `String(msg.message ?? '')` 兜底，`message` 可能是对象或 `undefined`，直接渲染会抛错。
3. 渲染期不要做 `JSON.parse`、日志等副作用，解析放到响应处理里，否则每次 token 都会重跑。
4. 失败消息用业务错误组件渲染，不再走 Markdown 解析，避免把错误栈当正文显示。
5. 切换会话或中止请求后，把旧消息的 `status` 归位，否则后台流会继续改写已结束的消息。
6. 列表 `key` 用消息 id，不用下标；回看历史会话时下标会复用实例，流式状态串到别的消息上。

## 反例

```tsx
// 错误：所有消息都开流式，message 直接当字符串
{messages.map((m) => (
  <XMarkdown content={m.message as string} streaming />
))}
```

## 示例

```tsx
import { useXChat } from '@ant-design/x';
import { XMarkdown } from '@ant-design/x-markdown';

export function Chat({ provider }: { provider: ChatProvider }) {
  const { messages, onRequest } = useXChat({ provider });

  return (
    <div className="chat">
      {messages.map((msg, index) => {
        // 只有最后一条生成中的消息开启流式容错
        const streaming = msg.status === 'loading' && index === messages.length - 1;
        return (
          <div key={msg.id} className="chat__item">
            {msg.status === 'error' ? (
              <div role="alert">生成失败，请重试</div>
            ) : (
              <XMarkdown
                content={String(msg.message ?? '')}
                streaming={streaming}
                components={mdComponents}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
```
