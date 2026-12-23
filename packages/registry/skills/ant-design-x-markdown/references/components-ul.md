---
skill: ant-design-x-markdown
title: components.ul
category: components 标签映射
names: [components.ul, ol, li]
summary: 列表保留 ul/ol/li 语义，只调整缩进、行距与嵌套层级
---

# `components.ul` / `ol` / `li`

> 返回目录：[index.md](../index.md)

## 用途

列表是 Markdown 里嵌套最频繁的结构，也是最容易被"用 div 模拟"破坏语义的地方。映射 `ul` / `ol` / `li` 后只调整缩进与行距，语义标签原样保留；同时要处理 `li` 内含代码块、段落时的间距叠加问题。

## 何时使用 / 何时不用

**用**
- 回答用有序或无序列表组织要点、步骤。
- 需要统一缩进、marker 样式与行距。
- 列表项内部还要容纳代码块、段落等块级内容。

**不用**
- 列表需要折叠、拖拽、勾选：用业务列表组件承载。
- 内容只是几个短句：用段落加分隔符更自然。
- 需要真正的树形结构：用 `Tree`，不是 Markdown 列表。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `components.ul` / `ol` | 无序与有序列表映射 | 两个键分别写，不要只映射 `ul` |
| `components.li` | 列表项映射 | 内部可含代码块与段落 |
| `children` | 已解析好的子节点 | 直接透传，不要手动补序号 |
| 缩进控制 | `padding-inline-start` | 不要用多个 `&nbsp;` 撑缩进 |
| marker 样式 | `::marker` 或 CSS 计数器 | 不要删掉 `list-style` 再插伪元素 |
| 其余透传属性 | 以安装版本为准 | `start`、`value` 等原样透传 |

## 使用规范

1. 保留 `ul` / `ol` / `li` 语义标签，用 `div` 模拟会丢掉读屏的列表播报与项数提示。
2. 嵌套缩进用 `padding-inline-start` 统一控制，不要叠加多层 `&nbsp;`，每层缩进会越来越歪。
3. `li` 内的代码块与段落要单独设间距，`li > p` 的 margin 会与列表项间距叠加，出现大段空白。
4. 流式中列表项是逐条追加的，不要给新增项加入场动画，否则每帧都闪一下。
5. 有序列表的起始序号由解析结果决定，不要写死 `start`，也不要手动补序号文本。
6. 自定义 marker 用 `::marker` 或计数器，删掉 `list-style` 再插伪元素会导致 marker 无法参与布局对齐。

## 反例

```tsx
// 错误：用 div 模拟列表，并手动补序号
components={{ ul: ({ children }) => <div className="list">{children}</div> }}
```

## 示例

```tsx
import { memo } from 'react';

// 列表语义标签必须保留，只加缩进与行距
export const MdUl = memo(function MdUl({ children }: { children?: React.ReactNode }) {
  return <ul className="md-list">{children}</ul>;
});

export const MdOl = memo(function MdOl({ children }: { children?: React.ReactNode }) {
  return <ol className="md-list md-list--ordered">{children}</ol>;
});

export const MdLi = memo(function MdLi({ children }: { children?: React.ReactNode }) {
  return (
    <li className="md-list__item" style={{ marginBottom: 6 }}>
      {children}
    </li>
  );
});
```
