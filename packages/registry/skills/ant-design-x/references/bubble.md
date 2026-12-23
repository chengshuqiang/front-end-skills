---
skill: ant-design-x
title: Bubble
category: 对话容器与消息
names: [Bubble]
summary: 渲染单条对话消息，包含角色头像、加载态、打字机与气泡样式
---

# `Bubble`

> Ant Design X（ant-design-x）· 分类：对话容器与消息
> 返回目录：[index.md](../index.md)

## 用途
对话界面里的一条消息（一问或一答）。它只负责这一条怎么显示：左右站位、头像、加载骨架、打字机与正文容器。
消息数组、流式追加、重试等状态不属于它，正文来源是 `useXChat` 的 `messages`，`Bubble` 只做受控渲染。

## 何时使用 / 何时不用
- 用：渲染单条用户提问或助手回答，需要按角色区分左右站位与头像。
- 用：助手回答正在流式生成，需要 `loading` 骨架或 `typing` 打字机效果。
- 用：单条消息需要自定义头部（模型名、时间）或底部（`Actions` 操作条）。
- 用：长文回答需要去掉气泡底色时，用 `variant="borderless"` 排版。
- 不用：多条消息不要手写 `map`，改用 `Bubble.List` 拿到统一 `roles` 与自动滚动。
- 不用：不要把 Markdown 原文塞进 `content`，应交给 `@ant-design/x-markdown` 渲染。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `content` | 消息正文，`ReactNode` 或返回 `ReactNode` 的函数 | 传 Markdown 渲染结果，不传原始 HTML |
| `placement` | `'start'` 助手 / `'end'` 用户 | 通常由 `Bubble.List` 的 `roles` 统一给 |
| `avatar` | 头像节点或 `{ icon, src }` 配置 | 与 `placement` 同侧显示 |
| `loading` | 是否显示加载骨架 | 由消息 `status === 'loading'` 派生 |
| `typing` | 打字机效果，`boolean` 或带步进间隔的对象 | 只给正在流式的最后一条开启 |
| `variant` | `'filled'` 带底色 / `'borderless'` 无底色 | 长文与代码块用 `borderless` |
| `header` / `footer` | 气泡上方、下方自定义区 | `footer` 常放 `Actions` 操作条 |
| `onTypingComplete` | 打字机播放结束回调 | 打完再挂操作按钮，避免按钮抖动 |

## 使用规范
1. 必须渲染在最外层 `XProvider` 子树内，主题只通过 `theme.token` 定制，不覆盖 `ant-*` 内部 class。
2. 正文只认 `useXChat` 的 `messages`，不要在组件内再 `useState` 复制一份内容。
3. 助手正文统一走 `@ant-design/x-markdown`，`streaming` 与 `loading` 同步；禁止 `dangerouslySetInnerHTML`。
4. `typing` 只对最后一条且 `status === 'loading'` 的消息开启，历史消息开启会造成整屏重排与掉帧。
5. 流式期间 `content` 每次都是累计全量文本，组件内不做拼接与 diff，差异由 `useXChat` 计算。
6. 列表场景用 `Bubble.List` 的 `items` + `roles` 收口，`key` 用消息 id，禁止用数组下标。
7. 不要在 `Bubble` 内部发请求或中断请求：中断由 `Sender` 的 `onCancel` 触发 `AbortController.abort()`。
8. 复制、重生成等图标操作补 `aria-label`，流式输出区域加 `aria-live="polite"`。

## 反例
```tsx
// 错误：原始 Markdown 直接进 content，且对所有消息都开打字机
<Bubble content={msg.text} typing />
<Bubble content={`**${msg.text}**`} loading={status === 'loading'} typing />
```

## 示例
```tsx
import { Bubble } from '@ant-design/x';
import { XMarkdown } from '@ant-design/x-markdown';
import { RobotOutlined, UserOutlined } from '@ant-design/icons';

type Msg = {
  id: string;
  role: 'user' | 'assistant';
  message: string;
  status: 'local' | 'loading' | 'success' | 'error';
};

export function MessageBubble({ msg }: { msg: Msg }) {
  const isAssistant = msg.role === 'assistant';
  const streaming = msg.status === 'loading';

  return (
    <Bubble
      placement={isAssistant ? 'start' : 'end'}
      avatar={{ icon: isAssistant ? <RobotOutlined /> : <UserOutlined /> }}
      variant={isAssistant ? 'borderless' : 'filled'}
      loading={streaming && !msg.message}
      typing={isAssistant && streaming ? { step: 2, interval: 40 } : false}
      content={
        isAssistant ? <XMarkdown content={msg.message} streaming={streaming} /> : msg.message
      }
    />
  );
}
```
