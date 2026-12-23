---
skill: ant-design-x-markdown
title: components.pre
category: components 标签映射
names: [components.pre]
summary: 接管整块代码容器，承载语言标识、复制栏与长代码折叠
---

# `components.pre`

> 返回目录：[index.md](../index.md)

## 用途

`code` 映射只能拿到代码文本，语言标签、复制按钮、行号这些都要一个外层容器来放，这就是 `pre` 的职责。流式期间代码块高度持续增长，容器不设固定高度才能正常滚动，同时复制按钮要能拿到未着色的原文。

## 何时使用 / 何时不用

**用**
- 代码块需要工具栏：语言标识、复制、下载、折叠。
- 需要统一代码块的外边距、圆角、滚动条样式。
- 需要给代码块加行号。

**不用**
- 只需语法着色：由 `components.code` 与高亮器完成。
- 代码块需要可编辑：那是编辑器组件，不是 Markdown 渲染范围。
- 正文没有代码块：不必映射。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `components.pre` | 映射键 `pre` 的组件 | 覆盖后所有代码块容器都走这里 |
| `children` | 已渲染好的 `code` 元素 | 直接包裹，不要再次解析 |
| 原文来源 | 由 `code` 映射向上提升的字符串 | 不要读 `pre` 的 `textContent` |
| 语言标识 | 取自 `code` 的 `language-xxx` | 取不到显示 `text` |
| 折叠阈值 | 行数或高度超过阈值才折叠 | 展开后保持滚动位置 |
| 其余透传属性 | 以安装版本为准 | 未知属性原样透传 |

## 使用规范

1. `children` 已是渲染好的 `code` 元素，直接包裹即可；不要在 `pre` 里再套一个带背景的 `div`，嵌套在列表或表格中会破坏缩进与对齐。
2. 复制按钮要复制原文：从 `code` 映射把源码字符串提升上来，或读 `code` 元素的 props；读 `pre` 的 `textContent` 会把行号与工具栏文案一起复制走。
3. 不要在这里对字符串二次高亮，着色职责归 `code`，两处都做会出现重复包裹的标签。
4. 行号用 CSS 计数器或伪元素实现，插入真实文本节点会被用户一起复制。
5. 语言标签从 `code` 的 `className` 读，未知语言显示 `text`，不要隐藏工具栏造成布局跳动。
6. 折叠长代码时容器不设固定高度或 `overflow: hidden`，流式中代码还在增长，会直接截断内容。
7. 复制按钮补 `aria-label`，只放图标时读屏无法识别。

## 反例

```tsx
// 错误：嵌套无意义 div，并从 textContent 复制（带上行号与提示文案）
<pre>{children}</pre>
```

## 示例

```tsx
import { memo } from 'react';

// children 已是渲染好的 code，这里只负责容器与工具栏
export const CodePre = memo(function CodePre({
  children,
  code,
  language,
}: {
  children?: React.ReactNode;
  code?: string;     // 由 code 映射提升上来的原文
  language?: string;
}) {
  return (
    <div className="md-code">
      <div className="md-code__bar">
        <span className="md-code__lang">{language ?? 'text'}</span>
        <button
          type="button"
          aria-label="复制代码"
          // 复制原文；剪贴板不可用时的降级放在点击处理里统一做
          onClick={() => navigator.clipboard.writeText(code ?? '')}
        >
          复制
        </button>
      </div>
      <pre className="md-code__pre">{children}</pre>
    </div>
  );
});
```
