---
skill: ant-design-x-markdown
title: CodeHighlighter
category: 代码高亮与重型渲染
names: [CodeHighlighter]
summary: 只在块级代码上做语法高亮，并按语言与源码记忆化结果
---

# `CodeHighlighter`

> 返回目录：[index.md](../index.md)

## 用途

把围栏代码块渲染成带语法着色的代码，语言标识来自 `language-xxx`。流式场景下代码内容每帧都在增长，必须按 `language + code` 记忆化分词结果，否则等于每个 token 都把全文重新分词一遍，长回答会明显掉帧。

## 何时使用 / 何时不用

**用**
- 回答里出现围栏代码块，且需要语法着色。
- 需要语言标签、复制按钮、行号等代码块增强（配合 `components.pre`）。
- 高亮器支持按需注册语言，能控制包体积。

**不用**
- 只有行内代码：加一层 CSS 即可，不必引入高亮器。
- 纯文本/日志输出：着色没有收益，反而增加分词开销。
- 首屏包必须极小：改用懒加载的高亮器，或关掉着色。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| 启用范围 | 仅块级代码 | 行内代码不要走高亮分支 |
| 语言来源 | `className` 中的 `language-xxx` | 取不到时输出纯文本，不要抛错 |
| 主题 | 跟随 `XProvider` 或 antd token | 深浅色切换需重新着色 |
| 记忆化键 | `language + code` | 流式中代码每帧变化，不缓存代价最高 |
| 语言包 | 按需注册 | 禁止全量引入语言包 |
| 渲染失败 | 降级纯文本 + 错误边界 | 不能让整条消息白屏 |
| 组件 props | 以安装版本为准 | 升级前核对安装版本的入参命名 |

## 使用规范

1. 只对块级代码启用；行内代码也走同一分支会把一行代码渲染成整块，并打乱段落行高。
2. 高亮结果按 `language + code` 记忆化（模块级 `Map` 或等价缓存）；流式期间不缓存等于每帧全文分词，这是卡顿的主要来源。
3. 未知语言直接输出纯文本，解析语言的正则不要抛错、不要 `throw` 进渲染树。
4. 高亮库输出若为 HTML 字符串，必须先经白名单清洗再注入；不要直接拼接模型文本。
5. 高亮异常用 `try/catch` 兜底并降级，外层用错误边界护住整条消息。
6. 未闭合的围栏交给 `streaming`，组件内不要补围栏标记或截断内容。
7. 语言包按需动态加载，注册表命中失败时按纯文本处理，不要在全量语言包上兜底。

## 反例

```tsx
// 错误：每次渲染新建高亮器、无缓存，且行内代码也走高亮
function Code({ className, children }: { className?: string; children?: React.ReactNode }) {
  const html = createHighlighter().highlight(String(children), className); // 无缓存
  return <code dangerouslySetInnerHTML={{ __html: html }} />;
}
```

## 示例

```tsx
import { CodeHighlighter } from '@ant-design/x-markdown';
import { memo } from 'react';

// 模块级缓存：language + code 相同则复用高亮结果
const highlightCache = new Map<string, React.ReactNode>();

export const HighlightedCode = memo(function HighlightedCode(props: {
  className?: string;
  children?: React.ReactNode;
}) {
  const code = String(props.children ?? '').replace(/\n$/, '');
  const language = /language-(\w+)/.exec(props.className ?? '')?.[1];
  const cacheKey = `${language ?? 'text'}:${code}`;
  const cached = highlightCache.get(cacheKey);
  if (cached) return <>{cached}</>;

  // 语言未知时降级纯文本；入参命名以安装版本为准
  const node = language ? (
    <CodeHighlighter language={language} code={code} />
  ) : (
    <code className="md-code-plain">{code}</code>
  );
  highlightCache.set(cacheKey, node);
  return <>{node}</>;
});
```
