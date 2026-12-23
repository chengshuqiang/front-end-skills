---
skill: ant-design-x-markdown
title: components.h1
category: components 标签映射
names: [components.h1, h2, h3]
summary: 正文标题降级渲染，避免与页面标题大纲和 SEO 结构冲突
---

# `components.h1` / `h2` / `h3`

> 返回目录：[index.md](../index.md)

## 用途

模型回答里出现 `#` 标题时，如果原样渲染 `h1`，就会和页面自身的标题大纲打架，影响 SEO 与读屏导航。把 `h1`/`h2`/`h3` 映射为带 class 的 `div` 或 `h4`/`h5`，让层级只由样式体现。流式过程中标题文本逐字增长，锚点生成也要在这种抖动下保持稳定。

## 何时使用 / 何时不用

**用**
- 回答会用 `#`、`##` 组织小节。
- 页面已有固定的 `h1`（如产品标题），需要避免大纲冲突。
- 需要给正文标题加统一间距与锚点。

**不用**
- 回答只有段落与列表：不映射标题，默认渲染足够。
- 渲染的是独立 Markdown 文档页面：那时标题就应该是页面大纲的一部分，不要降级。
- 内容要参与站内搜索索引：降级成 `div` 反而丢失语义，应保留真实标题。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `components.h1` / `h2` / `h3` | 各自映射到降级标签 | 三个键要分别写，不能只映射 `h1` |
| 降级标签 | `div` 或 `h4` / `h5` | 别输出 `h1`，也不要跳级 |
| `className` | 按层级给不同字号 | 用 CSS 变量统一控制 |
| `id` | 由标题文本生成，供锚点跳转 | 流式期间文本变化会导致 id 抖动 |
| `children` | 标题文本，来自模型 | 禁止 HTML 拼接与二次 Markdown 解析 |
| 其余透传属性 | 以安装版本为准 | 未知属性原样透传 |

## 使用规范

1. 气泡内标题一律降级，原样输出 `h1` 会破坏页面大纲，并让 SEO 抓到多条主标题。
2. 若页面已占用 `h1`，映射后的层级从 `h4` 起，保证文档顺序单调递增，不要出现 `h2` 接 `h5`。
3. 锚点 id 不要在流式期间生成：标题每来一个 token 就变一次，id 反复重建会让"跳到小节"失效、滚动位置乱跳。
4. 标题内容只渲染 `children`，不做 HTML 拼接，也不要再走一次 Markdown 解析。
5. 字号与间距用 className 或 CSS 变量控制，避免每个标签写内联样式。
6. 文本尾部的闭合 `#`（ATX 写法）交给解析器处理，不要在组件里手动清理。

## 反例

```tsx
// 错误：原样输出 h1，且用标题文本拼 id
components={{ h1: ({ children }) => <h1 id={String(children)}>{children}</h1> }}
```

## 示例

```tsx
import { createElement, memo } from 'react';

// 统一把正文标题降级，层级只由样式体现，不参与页面大纲
const makeHeading = (level: 1 | 2 | 3) =>
  memo(function Heading({ children }: { children?: React.ReactNode }) {
    return createElement(
      'div',
      {
        className: `md-heading md-heading--${level}`,
        role: 'heading',
        'aria-level': level,
      },
      children,
    );
  });

export const headingComponents = {
  h1: makeHeading(1),
  h2: makeHeading(2),
  h3: makeHeading(3),
};
```
