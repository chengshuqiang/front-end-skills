---
skill: ant-design-x-markdown
title: Bubble
category: 集成
names: [Bubble, content]
summary: 把 XMarkdown 结果放进气泡正文，并协调骨架、滚动与消息身份
---

# `Bubble` / `content`

> 返回目录：[index.md](../index.md)

## 用途

`Bubble` 只负责气泡外观与加载骨架，Markdown 解析全部交给 `XMarkdown`；职责分开才能在 token 陆续到达时不出现骨架与正文同时出现、气泡高度反复跳动。`content` 接受 ReactNode，正是放入已渲染正文的槽位。

## 何时使用 / 何时不用

**用**
- 助手与用户消息需要统一头像、底色、最大宽度的对话页。
- 一条消息里既有 Markdown，也有错误提示、附件卡片等业务节点。
- 需要骨架加载态与流式正文共存的列表。

**不用**
- 单条静态展示：直接渲染 `XMarkdown` 即可，不必套气泡。
- 消息布局完全自定义的工单看板：自行排版更直接。
- 渲染整页文档而非对话消息：用普通容器。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `content` | 气泡正文，接受 ReactNode | 传 `<XMarkdown />`，不要传原始字符串 |
| `loading` | 布尔值，是否显示骨架 | 仅正文为空时为真 |
| `avatar` / `placement` | 头像与左右位置 | 不要用它调正文字号 |
| `Bubble.List` 的 `items` | 消息数组，每项带 `key` | `key` 用消息 id，不用下标 |
| `autoScroll` | 是否自动滚到底部 | 需尊重用户上滑，提供回到底部 |
| 其余属性 | 以安装版本为准 | 升级前核对 antd 对应版本文档 |

## 使用规范

1. `content` 只放已渲染的 `<XMarkdown />`；把原始 Markdown 字符串交给 `Bubble` 不会解析，只会原样显示。
2. `loading` 只在正文为空时为真，首个字符到达立刻关闭，否则骨架与正文同现、气泡高度跳两次。
3. 不要给正文加随内容变化的 `key`，重挂载会丢掉代码块选区与复制态，这是该组合最常见的故障。
4. 长代码与宽表格的滚动放在块内部完成，不要靠撑宽气泡解决，否则整列消息宽度被顶开。
5. 列表 `key` 用消息 id；错误消息用业务组件渲染，不进入 Markdown 解析。
6. 自动滚动只在用户位于底部时触发，并合并到帧回调，避免每个 token 都写一次滚动位置。

## 反例

```tsx
// 错误：正文传字符串，key 随内容长度变化
<Bubble key={`${msg.id}-${msg.content.length}`} content={msg.content} loading />
```

## 示例

```tsx
import { Bubble } from '@ant-design/x';
import { XMarkdown } from '@ant-design/x-markdown';

const mdComponents = { code: MdCode, a: SafeLink, table: ScrollTable };

export function MessageList({ messages }: { messages: ChatMessage[] }) {
  const items = messages.map((msg, index) => {
    // 只有最后一条生成中的消息开流式
    const streaming = msg.status === 'loading' && index === messages.length - 1;
    return {
      key: msg.id,                        // 消息 id 作 key，流式更新不错位
      role: msg.role,
      loading: streaming && !msg.content, // 空内容才用骨架
      content:
        msg.status === 'error' ? (
          <div role="alert">生成失败，请重试</div>
        ) : (
          <XMarkdown content={msg.content} streaming={streaming} components={mdComponents} />
        ),
    };
  });

  return <Bubble.List autoScroll items={items} />;
}
```
