---
skill: ant-design-x-markdown
title: className
category: 核心渲染与流式
names: [className, style]
summary: 外层容器样式入口，负责排版、宽度与代码块主题变量的注入
---

# `className` / `style`

> 返回目录：[index.md](../index.md)

## 用途

给 Markdown 渲染结果挂一个外层容器类名或内联样式，用来统一次号、行高、最大宽度与代码块主题变量。它只作用于最外层容器，是"想改样式又不碰内部结构"的唯一推荐入口。深层标签的外观应该通过 `components` 映射后的自有类名控制。

## 何时使用 / 何时不用

**用**
- 需要在气泡内收敛正文字号、行高、段间距。
- 需要给代码块主题注入 CSS 变量（背景、边框、行高）。
- 需要在不同场景（浮动面板 / 全屏页）复用同一套 Markdown 排版。

**不用**
- 想改某个具体标签的结构或交互：应改用 `components` 映射。
- 想覆盖第三方库内部类名：优先用官方主题变量或 `XProvider` token。
- 只需要一处文字颜色：直接在业务容器上设，不必传进渲染器。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `className` | 字符串，挂在外层容器 | 只写容器级规则，不写深层后代选择器 |
| `style` | 内联样式对象 | 不要每次渲染新建对象字面量 |
| CSS 变量 | 代码主题、间距等由变量驱动 | 深浅色切换时只换变量值，不改组件 |
| 字号 / 行高 | `rem` / `em` 相对单位 | 跟随外层缩放，避免写死 `px` |
| 最大宽度 | 容器上限 + 内部横向滚动 | 不要用 `overflow: hidden` 直接裁剪 |

## 使用规范

1. 只在外层容器上写规则；用后代选择器大面积覆盖内部标签，升级后类名变化会整片失效。
2. `style` 必须是模块级常量或 `useMemo` 结果——每帧新建对象会让组件在流式期间反复 diff 甚至重建。
3. 间距、缩进统一在容器级 CSS 里定义，不要在映射组件里各写一份 `margin`，否则段落与列表的间距互相打架。
4. 颜色一律走 CSS 变量或 antd token，不写死色值，否则深色模式下代码块不可读。
5. 最大宽度限定在容器上，宽表格与长代码由内部容器滚动解决，不要靠裁剪切掉内容。
6. 不要用 `!important` 抢救样式；出现冲突先确认是不是映射组件引入了新的层叠上下文。
7. 容器加 `overflow-wrap: anywhere` 之类规则时同时兼顾代码块，避免长路径把气泡撑破。

## 反例

```tsx
// 错误：每帧新建 style 对象，并用后代选择器覆盖内部标签
<XMarkdown
  style={{ fontSize: 14, lineHeight: 1.6 }}
  className="md-body md-body h1 { font-size: 20px } div > p > span { color: red }"
  content={text}
/>
```

## 示例

```tsx
import { XMarkdown } from '@ant-design/x-markdown';

// 模块级常量：避免每次渲染创建新对象
const containerStyle = { maxWidth: 760, margin: '0 auto' } as const;

export function MarkdownBody({ text, streaming }: { text: string; streaming: boolean }) {
  return (
    <XMarkdown
      className="md-body"
      style={containerStyle}
      content={text}
      streaming={streaming}
      components={mdComponents}
    />
  );
}

// 配套样式（只作用于容器与容器变量）
// .md-body { font-size: 0.875rem; line-height: 1.75; --md-code-bg: var(--ant-color-fill-quaternary); }
// .md-body pre { background: var(--md-code-bg); overflow-x: auto; }
```
