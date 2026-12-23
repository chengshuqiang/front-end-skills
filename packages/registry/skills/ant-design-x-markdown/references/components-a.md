---
skill: ant-design-x-markdown
title: components.a
category: components 标签映射
names: [components.a]
summary: 链接映射，先过协议白名单再把外链安全地在新窗口打开
---

# `components.a`

> 返回目录：[index.md](../index.md)

## 用途

模型输出的链接不可信，直接渲染 `href` 会放大 `javascript:` 之类的注入面。映射 `a` 后先做协议白名单，再区分站内与外链：站内走路由，外链补 `target` 与 `rel`。流式中还会出现只写了一半的链接，这里也是兜住半截 `href` 的位置。

## 何时使用 / 何时不用

**用**
- 回答正文会出现链接、脚注或引用式链接。
- 需要外链统一新窗口并附带埋点。
- 需要拦截 `javascript:`、`data:`、`vbscript:` 等危险协议。

**不用**
- 正文从不出现链接、也没有用户可控内容：默认渲染即可。
- 链接要富交互（悬浮预览、右键菜单）：外层再包业务组件，但白名单仍保留在这里。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `href` | 链接地址，可能为空或半截 | 必须先 `trim` 再判断协议 |
| `children` | 链接文本，来自模型 | 禁止再用 `dangerouslySetInnerHTML` |
| 协议白名单 | 建议 `https`、`http`、`mailto` | 命中失败渲染为纯文本 |
| `target` / `rel` | 外链 `_blank` + `noopener noreferrer` | 站内链接不要加 |

## 使用规范

1. 先做协议白名单再渲染 `<a>`；不在白名单内的地址降级为 `<span>`，且不保留 `href`。
2. 外链固定 `target="_blank"` 与 `rel="noopener noreferrer"`；站内相对路径交给路由，避免整页刷新丢状态。
3. 流式期间 `href` 常是半截（例如 `https://exa`），判定不完整就先渲染纯文本，等 `streaming` 关闭再变成链接。
4. 协议判断要容错大小写与前导空白（`JavaScript:`、` javascript:`），只用 `startsWith('http')` 会被绕过。
5. 不要在链接组件里发请求或写跳转埋点副作用，统一交给路由与埋点层。
6. 外链补 `aria-label` 或图标提示"新窗口打开"，读屏用户无法从视觉获知。

## 反例

```tsx
// 错误：直接透传模型给的 href，危险协议可点击
<a href={href}>{children}</a>
```

## 示例

```tsx
import { memo } from 'react';

const ALLOWED = /^(https?:|mailto:)/i;

export const SafeLink = memo(function SafeLink({
  href,
  children,
}: {
  href?: string;
  children?: React.ReactNode;
}) {
  const raw = (href ?? '').trim();

  // 协议不在白名单，或流式中的半截地址：只输出文本
  if (!ALLOWED.test(raw)) {
    return <span className="md-link-plain">{children}</span>;
  }

  const external = /^https?:/i.test(raw);
  return (
    <a
      href={raw}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-label={external ? `${String(children)}，在新窗口打开` : undefined}
    >
      {children}
    </a>
  );
});
```
