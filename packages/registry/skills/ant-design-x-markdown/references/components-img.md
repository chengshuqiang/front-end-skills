---
skill: ant-design-x-markdown
title: components.img
category: components 标签映射
names: [components.img]
summary: 统一图片尺寸与懒加载，限制域名并在加载失败时兜底占位
---

# `components.img`

> 返回目录：[index.md](../index.md)

## 用途

模型给出的图片地址既不可控也不稳定：域名未白名单、地址可能只写了一半、图片可能 404。映射 `img` 后统一控尺寸、懒加载、失败占位，并保证图片到达时不把正文高度猛地顶起。

## 何时使用 / 何时不用

**用**
- 回答里会出现 Markdown 图片语法。
- 需要统一最大宽度、圆角与占位骨架。
- 需要限制图片来源域名或改走签名代理。

**不用**
- 图片只是少量固定图标：直接在文案里放业务组件。
- 需要缩放与预览：换 `Image` 之类的业务组件，但域名校验仍保留。
- 首屏关键图：显式关掉 `loading="lazy"`。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `components.img` | 映射键 `img` 的组件 | 覆盖后所有图片都走这里 |
| `src` | 图片地址，可能为空或半截 | 校验为完整 URL 后再请求 |
| `alt` | 替代文本 | 无描述时用空字符串，不要省略属性 |
| `loading` / `onError` | 懒加载与失败回调 | 失败换占位，不要无限重试 |
| 尺寸约束 | `max-width: 100%` + 宽高比容器 | 不要写死像素宽高 |

## 使用规范

1. 用宽高比容器预留位置，图片加载完成不会把正文顶下去导致滚动跳位。
2. `onError` 换成占位块并允许点开原链接，而不是让破图反复重试。
3. 域名白名单之外的地址降级为链接文本；`data:` 大图一律拒绝，既有注入风险也吃内存。
4. 流式期间 `src` 常是半截（例如 `https://cdn.exa`），要能 `new URL()` 解析成功再渲染 `<img>`，否则会打出一串无效请求。
5. 尺寸用 `max-width: 100%` 加比例约束，写死 `width` / `height` 会在不同气泡宽度下拉伸变形。
6. `alt` 优先用模型给的描述；没有描述时写 `alt=""`，让读屏跳过装饰图。

## 反例

```tsx
// 错误：直接渲染半截 src，没有失败兜底
components={{ img: (props) => <img {...props} width={640} height={480} /> }}
```

## 示例

```tsx
import { memo, useState } from 'react';

const ALLOWED_HOSTS = ['cdn.example.com', 'static.example.com'];

// 解析失败返回 null：避免对半截地址发起请求
function parseUrl(src?: string) {
  try {
    return src ? new URL(src) : null;
  } catch {
    return null;
  }
}

export const SafeImage = memo(function SafeImage({ src, alt }: { src?: string; alt?: string }) {
  const [broken, setBroken] = useState(false);
  const url = parseUrl(src);

  if (!url || broken || !ALLOWED_HOSTS.includes(url.hostname)) {
    return <span className="md-img-fallback">{alt || '图片不可用'}</span>;
  }

  return (
    <span className="md-img" style={{ aspectRatio: '16 / 9' }}>
      <img src={url.href} alt={alt ?? ''} loading="lazy" onError={() => setBroken(true)} />
    </span>
  );
});
```
