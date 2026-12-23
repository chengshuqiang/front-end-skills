---
name: ant-design-x
title: Ant Design X
package: "@ant-design/x"
version: 2.x
description: @ant-design/x 开发规范与用法：Bubble/Bubble.List、Sender、Conversations、Prompts、Welcome、Attachments、ThoughtChain、Suggestion、Actions、FileCard、Folder、CodeHighlighter、Mermaid、Notification、XProvider 的选用与写法，以及 useXAgent/useXChat 的职责边界、流式累计文本、中断、多会话分桶与错误处理。当项目依赖 @ant-design/x 或需要搭建 React AI 对话界面时使用。
tags: [react, ai, chat, ui, components]
docs: https://x.ant.design/components/overview-cn
---


# Ant Design X 开发规范

## 适用场景
- 项目依赖 `@ant-design/x`，需要搭建 AI 对话页（输入、消息流、会话列表、引导）。
- 需要在 `Bubble`、`Sender`、`Conversations`、`Prompts`、`ThoughtChain` 之间做选型与组合。
- 需要接入自有后端：流式响应、中断生成、重试、多会话切换。
- 排查文字重复闪烁、停止生成无效、Markdown 不渲染、多会话串消息。

## 使用流程

1. 先确认项目安装的包与主版本（查 `package.json` 与 lock 文件），不同大版本的 API 不通用。
2. 在本 skill 的 [index.md](index.md) 按业务意图锁定条目，再打开对应的 `references/<file>.md`，不要一次性读全部。
3. 按该条目的"关键 API / 使用规范"写代码；属性名、事件名、导出名以安装版本的官方文档为准，不凭记忆补参数。
4. 完成后逐条对照本文件"自检清单"，并跑项目自身的类型检查、Lint 与构建。

## 通用规范
1. **引入与版本**：1.x 从 `@ant-design/x` 导入 `useXAgent`/`useXChat`/`XRequest`；2.x 起拆到 `@ant-design/x-sdk`。动手前先看 `package.json` 版本，按安装版本选 import 路径。
2. **职责边界**：`useXAgent` 只管"一次请求怎么发"（走到 `onUpdate/onSuccess/onError`）；`useXChat` 只管"消息与会话状态"。两者都不负责渲染。
3. **状态归属**：消息数组只存在于 `useXChat`；输入框文本、当前会话 key、附件列表属于页面受控状态，不要再复制一份 messages。
4. **流式累计**：`onUpdate` 必须传**累计全量文本**，由 `useXChat` 计算差异；传增量会被当成全量拼接，出现重复或闪烁。
5. **中断**：请求必须可中断——`AbortController` 存 `useRef`，`Sender` 的 `onCancel` 里 `abort()`，卸载时也 abort；`AbortError` 不算失败，不要再 `onError`。
6. **错误处理**：网络/服务端错误统一走 `onError` 并把消息 `status` 置为失败态，界面上提供"重试"入口（重新 `onRequest`），不要静默吞掉。
7. **性能**：长会话用 `Bubble.List` 的 `autoScroll` + 历史分页加载；`items` 用 `useMemo` 派生，避免每帧新建数组导致全列表重渲染。
8. **主题**：只通过 `XProvider` 的 `theme.token` 与 `locale` 定制，与 antd `ConfigProvider` 并列使用；禁止覆盖 `ant-*` 内部 class。
9. **渲染安全**：助手 `content` 交给 `@ant-design/x-markdown` 渲染，禁止 `dangerouslySetInnerHTML` 直接注入模型输出；外链与图片要做协议白名单。
10. **可访问性**：`Sender` 的发送/停止要有可读文案，纯图标操作（`Actions`）补 `aria-label`，流式输出区域加 `aria-live="polite"` 便于读屏。

## 组件 / API 目录

共 21 个条目，已拆分为 `references/` 下的单文件：**先读 [index.md](index.md) 选型，再按需打开对应文件**，不要一次性读取全部。

| 分类 | 条目数 |
| --- | --- |
| 对话容器与消息 | 6 |
| 输入与附件 | 5 |
| 推理与工具 | 5 |
| 全局与 hooks | 5 |

完整清单与文件映射见 [index.md](index.md)。

## 代码模板

```tsx
// 模板 1：单会话对话——useXAgent 管请求、useXChat 管消息、Sender 负责中断
// 组件来自 @ant-design/x；2.x 起 hooks 拆到 @ant-design/x-sdk（1.x 才从 @ant-design/x 导入 hooks）
import { Bubble, Prompts, Sender, Welcome, XProvider } from '@ant-design/x';
import { useXAgent, useXChat } from '@ant-design/x-sdk';
import { XMarkdown } from '@ant-design/x-markdown';
import { useEffect, useRef } from 'react';

export function ChatPage() {
  const abortRef = useRef<AbortController | null>(null);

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
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          onUpdate(acc);                       // 必须传累计全量文本
        }
        acc += decoder.decode();               // 冲刷解码器残留的多字节字符
        onUpdate(acc);
        onSuccess(acc);
      } catch (error) {
        if ((error as Error).name === 'AbortError') return;   // 主动中断不算失败
        onError(error as Error);
      } finally {
        // 只清理自己这一个控制器，避免把后来请求的句柄置空
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
  });

  const { messages, onRequest, isRequesting } = useXChat({ agent });

  // 卸载时中断，避免响应写回已卸载组件
  useEffect(() => () => abortRef.current?.abort(), []);

  const items = messages.map(({ id, message, status }) => ({
    key: id,                                   // 稳定 key，禁止用下标
    role: status === 'local' ? 'user' : 'assistant',
    loading: status === 'loading',
    content: <XMarkdown content={String(message ?? '')} streaming={status === 'loading'} />,
  }));

  return (
    <XProvider theme={{ token: { colorPrimary: '#1677ff' } }}>
      {messages.length === 0 ? (
        <Welcome
          title="前端助手"
          description="基于团队组件库规范回答"
          extra={
            <Prompts
              items={[{ key: '1', label: '表格如何做服务端分页？' }]}
              onItemClick={({ data }) => onRequest({ message: data.label })}
            />
          }
        />
      ) : (
        <Bubble.List autoScroll items={items} />
      )}
      <Sender
        loading={isRequesting}
        onSubmit={(text) => onRequest({ message: text })}
        onCancel={() => abortRef.current?.abort()}
      />
    </XProvider>
  );
}
```

```tsx
// 模板 2：多会话——每个 Conversation key 一套 messages，切换时分别实例化
const [activeKey, setActiveKey] = useState('default');
// key 变化即重建 hook 状态：用 key 触发重新挂载，避免共享 messages
<Conversations items={list} activeKey={activeKey} onActiveChange={setActiveKey} />
<ChatSession key={activeKey} sessionId={activeKey} />
// 注意：key 重建只做内存隔离，不等于持久化；历史消息仍需按 sessionId 从后端拉取与保存
```

## 常见错误对照
| 现象 | 根因 | 正确做法 |
| --- | --- | --- |
| 文字重复或闪烁 | `onUpdate` 传增量被当成全量 | 统一传累计全量字符串，由 `useXChat` 做 diff |
| 停止生成无效 | 没有持有 `AbortController` | 存 `useRef`，`Sender` 的 `onCancel` 中 `abort()` |
| 中断后弹出错误提示 | `AbortError` 走进了失败分支 | 捕获时判断 `error.name === 'AbortError'` 并直接 return |
| 助手消息不渲染 Markdown | 把字符串直接塞进 `content` | 用 `@ant-design/x-markdown` 渲染，并处理流式容错 |
| 多个会话串消息 | 所有会话共用一个 `messages` | 按会话 key 分桶，`key` 变化时重建会话组件 |
| 主题不生效 | 未使用 `XProvider` 或包在错误层级 | 最外层包一次 `XProvider`，与 `ConfigProvider` 并列 |
| import 报错找不到 hooks | 2.x 已拆到 `@ant-design/x-sdk` | 按 `package.json` 版本调整 import 路径 |
| 输入框发送后不清空 | `Sender` 用了非受控写法 | `value` + `onChange` 受控，提交成功后显式清空 |
| 长会话滚动卡顿 | 所有消息都在 `typing`，且每帧新建 `items` | 只给最后一条开 `typing`，`items` 用 `useMemo` |

## 自检清单
- [ ] 已确认 `@ant-design/x` 版本，`useXAgent`/`useXChat` 的 import 来源正确
- [ ] `useXAgent` 只发请求，`useXChat` 只维护消息与会话
- [ ] `onUpdate` 传的是累计全量文本
- [ ] 请求可中断：`AbortController` 存 ref，`onCancel` 与卸载都会 abort
- [ ] `AbortError` 不触发错误提示，真实错误有重试入口
- [ ] 助手消息走 `@ant-design/x-markdown`，无原始 HTML 注入
- [ ] 多会话按 key 隔离，切换后不会串消息
- [ ] 最外层只有一个 `XProvider`，图标操作有可读文案
