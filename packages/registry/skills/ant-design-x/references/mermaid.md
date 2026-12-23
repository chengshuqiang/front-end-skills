---
skill: ant-design-x
title: Mermaid
category: 推理与工具
names: [Mermaid]
summary: 把模型输出的 Mermaid 定义字符串渲染成流程图、时序图等结构图
---

# `Mermaid`

> Ant Design X（ant-design-x）· 分类：推理与工具
> 返回目录：[index.md](../index.md)

## 用途
助手回答里给出 `graph TD`、`sequenceDiagram` 这类文本时，把它画成真正的图。
组件只接收图定义字符串并渲染 SVG，不负责从 Markdown 里抽取代码块。
通常注册到 Markdown 渲染器的 `code` 节点，语言标记为 `mermaid` 时启用。

## 何时使用 / 何时不用
- 用：回答需要展示流程、时序、状态机、类关系等结构。
- 用：用户明确要求「画个流程图」，模型返回 Mermaid 文本。
- 用：图中节点文本来自模型输出，需要按文本转义渲染。
- 不用：简单表格或列表用 Markdown 原生语法，不必引入 Mermaid。
- 不用：流式生成中的半截定义不要实时渲染，等代码块闭合再画。
- 不用：需要可编辑、可拖拽的图形编辑器时用专业作图库，Mermaid 是只读渲染。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `children` | Mermaid 定义字符串，如 `graph TD; A-->B` | 传纯文本，不要带 Mermaid 代码围栏标记 |
| `className` / `style` | 外层容器样式 | 容器宽度决定图的自适应缩放 |
| 渲染错误处理 | 定义非法时抛出，需外层错误边界兜底 | 回调名以安装版本为准，没有就用 `ErrorBoundary` |

## 使用规范
1. 放在 `XProvider` 子树内，图内文字色跟随主题 token，深色模式要单独验证对比度。
2. 一定要包错误边界：模型输出的图定义经常有语法错误，不能让它炸掉整条消息。
3. 渲染失败时回退展示原始定义文本，并提示「图定义有误」，不要显示空白块。
4. 流式期间只在代码块闭合（出现结束围栏）后渲染，半截定义会持续重绘并报错。
5. 首屏不要静态引入 Mermaid 运行时，用动态 `import` 懒加载，否则首包明显变大。
6. 图定义来自模型输出，节点文本按纯文本处理，禁止拼接 `dangerouslySetInnerHTML`。
7. 复杂图（节点数过多）要限制尺寸并允许滚动，否则会撑坏气泡布局。
8. 同一消息里多个图各自独立边界，单图失败不影响其余内容。

## 反例
```tsx
// 错误：直接渲染流式中的半截定义，且没有错误边界
{streaming && <Mermaid>{partialCodeChunk}</Mermaid>}
```

## 示例
```tsx
import { Mermaid } from '@ant-design/x';
import { Component, type ReactNode, useMemo } from 'react';

class ChartBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function DiagramBlock({ definition, closed }: { definition: string; closed: boolean }) {
  const fallback = useMemo(
    () => (
      <pre aria-label="图定义有误，已显示原文">
        <code>{definition}</code>
      </pre>
    ),
    [definition],
  );

  // 代码块未闭合时不渲染，避免半截定义反复报错
  if (!closed) return <pre>{definition}</pre>;

  return (
    <ChartBoundary fallback={fallback}>
      <Mermaid>{definition}</Mermaid>
    </ChartBoundary>
  );
}
```
