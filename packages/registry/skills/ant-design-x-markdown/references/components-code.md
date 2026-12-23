---
skill: ant-design-x-markdown
title: components.code
category: components 标签映射
names: [components.code]
summary: 分流行内与块级代码，块级解析语言标识并交给高亮渲染
---

# `components.code`

> 返回目录：[index.md](../index.md)

## 用途

Markdown 里行内反引号与围栏代码块都会落到 `code` 标签，映射后必须在同一个组件里分流：行内保持轻量，块级交给高亮容器。分流错了表现为行内代码被撑成一整块，或者流式高亮的开销把整段正文拖慢。

## 何时使用 / 何时不用

**用**
- 回答里同时出现行内代码与围栏代码块。
- 需要语言标识、复制按钮、行号等块级增强。
- 需要在流式过程中对高亮结果做记忆化。

**不用**
- 正文只有行内代码：默认渲染加一层 CSS 即可。
- 代码块需要折叠、行号、工具栏等整套容器：改用 `components.pre` 接管。
- 内容全程纯文本：不引入高亮器。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `components.code` | 映射键 `code` 的组件 | 行内与块级共用，必须自行分流 |
| `inline` | 布尔标记，区分行内与块级 | 缺失时按块级处理会误伤行内代码 |
| `className` | 形如 `language-ts` 的语言标识 | 解析失败降级纯文本，不要抛错 |
| `children` | 代码文本；块级被高亮后可能已是 ReactNode | 不要假设永远是 string |
| 返回值 | 行内返回 `<code>`，块级返回高亮节点 | 外层容器由 `pre` 负责，避免重复包裹 |
| 其余透传属性 | 以安装版本为准 | 未知属性原样透传，不要丢弃 |

## 使用规范

1. 用 `inline` 判断分支；不区分会让行内代码变成整块高度，是这类页面最常见的视觉事故。
2. 语言从 `className` 里的 `language-xxx` 解析，取不到就输出纯文本，不因未知语言中断渲染。
3. 块级分支不要再包一层 `<pre>`，容器归 `components.pre` 管，否则出现双层滚动条与多余内边距。
4. 高亮后的 `children` 可能已是 ReactNode，复制原文要从入口字符串取，不要在渲染结果上 `String()`。
5. 高亮结果按 `language + code` 记忆化，流式期间代码每帧都变，不缓存等于每帧全文分词。
6. 行内分支不要注册语言包、不要做词法分析，代价与收益完全不匹配。
7. 未闭合的围栏交给 `streaming`，组件内补围栏标记或截断会让收尾瞬间结构跳变。

## 反例

```tsx
// 错误：不区分 inline，把行内代码也渲染成块
function Code({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <pre>
      <code className={className}>{children}</code>
    </pre>
  );
}
```

## 示例

```tsx
import { memo } from 'react';

interface CodeProps {
  inline?: boolean;
  className?: string;
  children?: React.ReactNode;
}

// 模块级声明：引用稳定，不会每次渲染都换组件类型
export const MdCode = memo(function MdCode({ inline, className, children }: CodeProps) {
  const language = /language-(\w+)/.exec(className ?? '')?.[1];

  if (inline) {
    // 行内代码：只加轻量样式，不做高亮
    return <code className="md-code-inline">{children}</code>;
  }

  // 块级代码：语言未知时按纯文本输出，容器交给 components.pre
  return (
    <code className={className} data-language={language ?? 'text'}>
      {children}
    </code>
  );
});
```
