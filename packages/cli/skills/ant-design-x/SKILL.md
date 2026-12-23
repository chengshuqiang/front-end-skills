---
name: ant-design-x
title: Ant Design X
package: "@ant-design/x"
description: 使用 @ant-design/x 构建 React AI 对话界面：Bubble/Sender/Conversations/Prompts/Welcome/Attachments/ThoughtChain 组件用法、useXAgent 与 useXChat 数据流、流式消息与请求中断、XProvider 主题。当项目依赖 @ant-design/x 或需要搭建 AI 聊天/助理类前端时使用。
tags: [react, ai, chat, ui]
docs: https://x.ant.design/
---

# Ant Design X 开发规范

## 组成

- `@ant-design/x`：AI 交互组件（Bubble、Sender、Conversations、Prompts、Welcome、Attachments、ThoughtChain、Suggestion）。
- `@ant-design/x-sdk`（新版本）：`useXAgent` / `useXChat` 等服务端对接 hook。旧版本从 `@ant-design/x` 导出，先看项目安装版本再定 import 路径。
- 依赖 `antd@5.x`，必须由 `XProvider` 提供上下文与主题。

## 核心约定

1. **对话消息用 `useXChat` 管理**：不要手写 messages 数组 + 自己拼接流式片段，否则中断、重试、多会话状态容易错乱。
2. **流式输出**：`onUpdate` 中增量更新 `message` 字段，标记 `status: 'loading' | 'success' | 'error'`。
3. **请求必须可中断**：`AbortController` 传给 fetch，卸载或点"停止生成"时 abort。
4. **Bubble 的 `content` 用 `@ant-design/x-markdown` 渲染**（或多模态 ReactNode），不要直接把 markdown 字符串塞进 `<div>`。
5. **长列表**：`Bubble.List` 支持 `autoScroll`，消息过多需虚拟滚动或分页加载历史。
6. **XProvider 只包一次**，主题与 locale 通过它下传。

## 典型实现

```tsx
import { Bubble, Conversations, Prompts, Sender, useXAgent, useXChat, XProvider } from '@ant-design/x';
import { Avatar } from 'antd';
import { useRef } from 'react';

const agent = useXAgent({
  request: async ({ message }, { onUpdate, onSuccess, onError }) => {
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
        signal: controller.signal,
      });
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        onUpdate(buffer);           // 全量快照，由 useXChat 负责 diff
      }
      onSuccess(buffer);
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
      onError(error as Error);
    }
  },
});

const { onRequest, messages } = useXChat({ agent });

<XProvider theme={{ token: { colorPrimary: '#1677ff' } }}>
  <Conversations items={sessions} activeKey={activeKey} onActiveChange={setActiveKey} />
  <Bubble.List
    items={messages.map(({ id, message, status }) => ({
      key: id,
      role: 'assistant',
      content: message,
      loading: status === 'loading',
      avatar: <Avatar>AI</Avatar>,
    }))}
    autoScroll
  />
  <Sender onSubmit={(text) => onRequest({ message: text })} onCancel={() => abortRef.current?.abort()} />
</XProvider>
```

## 易错点

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 流式文字闪烁 | 每次 onUpdate 传增量但被当全量 | 统一传**累计全量字符串**，或改用 chunk 模式 |
| 停止生成无效 | 未持有 AbortController | 保存 controller 并在 onCancel 中 abort |
| markdown 不渲染 | content 传了字符串 | 用 `@ant-design/x-markdown` 的 Markdown 组件 |
| 多会话串消息 | 所有会话共用一个 messages 数组 | 按 conversation key 分桶存 messages |
| 主题不生效 | 未使用 XProvider | 在最外层包裹 XProvider |

## 自检清单

- [ ] 用 useXChat/useXAgent 而非手写消息状态
- [ ] 流式请求可中断，卸载时 abort
- [ ] 助手消息走 markdown 渲染并处理 XSS
- [ ] 多会话按 key 隔离消息
- [ ] 消息列表有滚动与历史加载策略
