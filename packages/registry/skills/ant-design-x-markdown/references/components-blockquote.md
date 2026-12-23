---
skill: ant-design-x-markdown
title: components.blockquote
category: components 标签映射
names: [components.blockquote]
summary: 引用块只加左边线与浅底色，内部代码与表格沿用同一套映射
---

# `components.blockquote`

> 返回目录：[index.md](../index.md)

## 用途

把 Markdown 的 `>` 引用渲染成带左边线和浅底色的块，并在视觉上与原回答正文区分。它同时要处理引用内部的代码块、表格与段落，这些标签仍然落到同一套 `components` 映射上，排版不能因嵌套而错位。

## 何时使用 / 何时不用

**用**
- 回答里引用了用户原话、原文片段或外部文档摘录。
- 需要把"引用内容"与"模型自己的结论"在视觉上分层。
- 引用块内仍需保留代码块、表格的正确渲染。

**不用**
- 表达告警、错误、风险提示：用业务的 `Alert` 组件，语义更明确。
- 只是强调一句话：用加粗或强调色即可，不必套引用块。
- 内容需要折叠或可复制：用代码块或业务卡片承载。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `components.blockquote` | 映射键 `blockquote` 的组件 | 覆盖后所有引用块都走这里 |
| `children` | 已解析好的内部节点 | 直接渲染，不要二次解析字符串 |
| `className` | 自定义样式入口 | 用 CSS 变量控制边线与底色 |
| 内部标签 | `p`、`code`、`a`、`table` 仍走各自映射 | 不要在这里重新实现 |
| 嵌套层级 | 支持多层 `>` | 建议限制在两层内 |
| 其余透传属性 | 以安装版本为准 | 未知属性原样透传 |

## 使用规范

1. 只用左边线与浅底色区分引用，不靠放大字号或加粗，否则与标题、强调的视觉层级打架。
2. 告警与错误信息交给 `Alert`，不要让引用块承担语义，读屏用户无法识别风险。
3. 不要在引用块上设 `overflow: hidden`，内部代码块与宽表格的横向滚动会被裁掉。
4. 引用内部的段落间距要单设（`blockquote > p`），与正文段落 margin 叠加会出现大块空白。
5. 流式期间引用块经常只有半行或只有一个 `>`，不要补内容、也不要 trim 掉 `>` 前缀。
6. 嵌套引用限制在两层，深层缩进会把可用宽度挤到不可读。
7. 引用块内的链接仍要经过 `components.a` 的白名单，不要在内部放宽。

## 反例

```tsx
// 错误：用引用块表达错误提示，且裁掉了内部滚动
<blockquote style={{ overflow: 'hidden' }}>请求失败：429 Too Many Requests</blockquote>
```

## 示例

```tsx
import { memo } from 'react';

// 引用块只负责样式，内部标签继续沿用同一套映射
export const MdBlockquote = memo(function MdBlockquote({
  children,
}: {
  children?: React.ReactNode;
}) {
  return (
    <blockquote
      className="md-quote"
      style={{
        borderInlineStart: '3px solid var(--ant-color-border)',
        background: 'var(--ant-color-fill-quaternary)',
        padding: '8px 12px',
        margin: '8px 0',
      }}
    >
      {children}
    </blockquote>
  );
});
```
