---
skill: ant-design-x-markdown
title: streaming
category: 核心渲染与流式
names: [streaming]
summary: 流式容错开关，语法未闭合时保持结构稳定并在结束后完整解析
---

# `streaming`

> 返回目录：[index.md](../index.md)

## 用途

打开后解析器把"还没写完"的内容当作中间态处理：未闭合的围栏代码块、半截表格行、落单的强调符号都不会立刻渲染成最终结构，避免逐帧抖动。生成结束时置为 `false`，触发一次完整解析，让半截语法正常收尾。

## 何时使用 / 何时不用

**用**
- 消息列表最后一条、`status === 'loading'` 的助手消息。
- 通过 SSE / WebSocket 增量追加文本的场景。
- 回答里可能出现表格、围栏代码块、列表等结构型语法。

**不用**
- 历史消息与已结束的消息，一律 `false`。
- 静态文档预览、Markdown 编辑器右侧预览：内容一次成型。
- 纯文本或只有单行行内语法的内容，容错没有收益。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `streaming` | `true` / `false`，流式容错开关 | 只有最后一条生成中的消息为 `true` |
| `content` | 随 token 递增的 Markdown 字符串 | 与 `streaming` 同步更新，不要滞后一帧 |
| `components` | 标签映射 | 流式期间必须保持引用稳定，否则每帧重建 |
| 状态绑定方式 | 建议直接绑 `msg.status === 'loading'` | 不要用 `content.length > 0` 推断 |
| 其余 props | 以安装版本为准 | 升级前核对安装版本的行为差异 |

## 使用规范

1. 只有列表最后一条、且状态为生成中的消息置 `true`；历史消息固定 `false`。
2. 生成结束必须显式置 `false`——忘记关闭会让半截语法永久停留在中间态，收尾的代码块永远不渲染。
3. 不要用"内容是否为空"推断流式状态：首个 token 到达前与生成结束后内容可能都为空，判断会错。
4. 重试、切换会话、用户中止时立刻把旧消息置 `false`，避免后台流继续更新已结束的消息。
5. 映射组件不要读取 `streaming` 改变自身结构，只依赖传入的 props，否则结束瞬间整块重排。
6. 流式期间避免对 `content` 做整体格式化（trim、正则替换），内容会跳变并破坏语法中间态。
7. 结束态切换后主动校正一次滚动位置，避免收尾解析改变高度导致视口错位。

## 反例

```tsx
// 错误：所有消息都开流式，且用内容长度推断状态
<XMarkdown content={m.content} streaming={m.content.length > 0} />
```

## 示例

```tsx
import { XMarkdown } from '@ant-design/x-markdown';
import { useMemo } from 'react';

interface Msg {
  id: string;
  content: string;
  status: 'loading' | 'done' | 'error';
}

export function MessageBody({ msg, isLast }: { msg: Msg; isLast: boolean }) {
  // 只有最后一条生成中的消息开启流式容错
  const streaming = isLast && msg.status === 'loading';

  const body = useMemo(
    () => (
      <XMarkdown
        key={msg.id}
        content={msg.content}
        components={mdComponents}
        streaming={streaming}
      />
    ),
    [msg.id, msg.content, streaming],
  );

  return body;
}
```

> 提示：`key` 用消息 id 而不是下标；切会话后下标会复用旧实例，流式状态容易串到别的消息上。
