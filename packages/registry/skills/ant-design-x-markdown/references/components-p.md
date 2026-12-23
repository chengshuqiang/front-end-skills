---
skill: ant-design-x-markdown
title: components.p
category: components 标签映射
names: [components.p]
summary: 段落映射统一行高与段间距，并过滤流式产生的空段落
---

# `components.p`

> 返回目录：[index.md](../index.md)

## 用途

段落是正文里出现频率最高的标签，行高与段间距必须统一，否则长回答会显得松散或粘连。流式渲染还会不断产生只含空白的段落，这类节点会堆出大片空白并撑高滚动高度，需要在映射层直接过滤掉。

## 何时使用 / 何时不用

**用**
- 需要统一正文行高、段间距、最大行宽。
- 流式中出现连续空段落、正文高度异常增长。
- 希望在段落层做文本选择与排版细节控制。

**不用**
- 只调字号颜色：在外层 `className` 上写 CSS 即可，不必映射。
- 段落内要放卡片、图表等业务块：那应该由独立的组件语法承载，而不是塞进 `p`。
- 内容需要逐行高亮：用代码块，而不是段落。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `components.p` | 映射键 `p` 的组件 | 覆盖后所有段落都走这里 |
| `children` | 已解析好的行内节点 | 不要做字符串清洗或截断 |
| `className` | 段落样式入口 | 行高与间距用 CSS 变量 |
| 空段落判断 | `children` 为空或仅空白 | 直接返回 `null` |
| 嵌套限制 | `p` 内不要出现块级元素 | 交给解析器拆段 |
| 其余透传属性 | 以安装版本为准 | 未知属性原样透传 |

## 使用规范

1. 段落只负责行高与间距，不要在组件里 trim、截断或改写文本，收尾解析会与流式结果不一致。
2. `children` 为空或仅含空白时返回 `null`：流式期间会连续产出空段落，堆起来会把正文顶出大块空白。
3. 不要在 `p` 里塞 `div`、`table`、`pre` 等块级元素，浏览器会自动修复 DOM，导致结构错位与样式丢失。
4. 间距只用一种机制（统一 margin 或父级 `gap`），相邻 margin 塌陷会让段间距忽大忽小。
5. 流式中最后一段可能只有半个词，不要追加省略号或占位字符，收尾时会重复出现。
6. 段落里的行内代码与链接沿用 `code` / `a` 映射，不要在这里另写一套。

## 反例

```tsx
// 错误：不过滤空段落，还把块级内容塞进 p
components={{ p: ({ children }) => <p style={{ margin: 0 }}>{children}</p> }}
```

## 示例

```tsx
import { Children, memo } from 'react';

// 流式中会产出只含空白的段落，过滤掉避免撑高正文
function isEmpty(children?: React.ReactNode) {
  return Children.toArray(children).every(
    (node) => typeof node !== 'string' || node.trim() === '',
  );
}

export const MdParagraph = memo(function MdParagraph({
  children,
}: {
  children?: React.ReactNode;
}) {
  if (isEmpty(children)) return null;

  return (
    <p className="md-p" style={{ lineHeight: 1.7, margin: '0 0 12px' }}>
      {children}
    </p>
  );
});
```
