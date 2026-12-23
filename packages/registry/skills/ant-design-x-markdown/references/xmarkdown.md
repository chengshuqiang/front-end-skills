---
skill: ant-design-x-markdown
title: XMarkdown
category: 核心渲染与流式
names: [XMarkdown]
summary: 助手消息正文的唯一渲染入口，统一承担流式解析与标签映射
---

# `XMarkdown`

> 返回目录：[index.md](../index.md)

## 用途

把模型返回的原始 Markdown 字符串解析为 React 节点，并在 token 持续追加的过程中保持结构稳定。它是 AI 对话正文的唯一入口：流式容错、标签映射、与 `Bubble` / `useXChat` 的数据约定都收敛在这里。相比直接用 `react-markdown`，它把"半截语法"的处理内置掉了。

## 何时使用 / 何时不用

**用**
- 渲染助手回答正文，且内容由流式 token 不断追加。
- 需要把 `code` / `table` / `a` 等标签替换成带交互的业务组件。
- 需要历史消息与正在生成的消息共用同一套排版。

**不用**
- 渲染一次性静态文章或运营富文本：`react-markdown` 更轻，无需流式容错。
- 渲染后台配置的 HTML：走 HTML 白名单清洗，不要先转 Markdown 再解析。
- 只展示纯文本：直接输出字符串，不必引入解析器。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `content` | 原始 Markdown 字符串 | 只接受 string；已渲染好的 HTML 不要再传进来 |
| `streaming` | 布尔值，流式容错开关 | 仅"正在生成的那条"为 `true`，结束必须置 `false` |
| `components` | 标签名到 React 组件的映射对象 | 引用必须稳定，否则整块 DOM 重新挂载 |
| `className` / `style` | 作用在外层容器 | 控制字号、行高、最大宽度，不做深层标签覆盖 |
| 其余 props | 以安装版本为准 | 该包迭代较快，升级前核对 `package.json` 与对应版本文档 |

## 使用规范

1. `content` 只传 Markdown 原文；模型输出里的 HTML 片段一律当文本，禁止 `dangerouslySetInnerHTML`。
2. `streaming` 与消息 `status` 严格一致，历史消息固定 `false`，只有列表最后一条生成中的消息为 `true`。
3. `components` 定义在模块级（或用 `useMemo` 固定引用）；每次渲染新建映射对象会让解析结果整体重建，表现为正文闪动 —— 这是最常见的坑。
4. 列表 `key` 用消息 id，不要拼接 `content.length`，否则每来一个 token 就换一次组件实例。
5. 内容为空时先渲染占位骨架，等首个字符到达再挂载 `XMarkdown`，避免骨架与正文同时出现。
6. 一个实例只渲染一条消息；不要嵌套使用，外层会把内层 `content` 当普通文本转义。
7. 解析异常要有兜底：错误边界或 try/catch 降级纯文本，避免整条消息白屏。

## 反例

```tsx
// 错误：映射每次渲染新建，key 里混入内容长度
<XMarkdown
  key={`msg-${msg.id}-${msg.content.length}`}
  content={msg.content}
  streaming={msg.status === 'loading'}
  components={{ code: (props) => <CodeBlock {...props} /> }}
/>
```

## 示例

```tsx
import { XMarkdown } from '@ant-design/x-markdown';

// 映射组件定义在模块级，引用稳定
const mdComponents = { code: CodeBlock, a: SafeLink, table: ScrollTable };

interface AnswerProps {
  text: string;
  status: 'loading' | 'done' | 'error';
  isLast: boolean;
}

export function Answer({ text, status, isLast }: AnswerProps) {
  if (status === 'error') {
    // 失败态不进 Markdown，避免半截内容被继续解析
    return <div role="alert">生成失败，请重试</div>;
  }

  // 只有最后一条且仍在生成时开启流式
  const streaming = isLast && status === 'loading';

  return (
    <XMarkdown
      className="md-body"
      content={text}
      components={mdComponents}
      streaming={streaming}
    />
  );
}
```
