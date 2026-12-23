---
skill: ant-design-react
title: Image
category: 数据展示
names: [Image, Image.PreviewGroup]
summary: 图片展示与点击预览组件，支持加载占位、失败兜底与多图切换浏览
---

# `Image` / `Image.PreviewGroup`

> 返回目录：[index.md](../index.md)

## 用途
展示图片并支持点击放大预览，例如商品图、凭证截图、附件缩略图。视觉上是带圆角的图片，点击后出现带缩放与左右切换的全屏预览层。

## 何时使用 / 何时不用
- 用：需要点击查看大图（凭证、图纸）。
- 用：需要多图在同一预览层里左右翻看（`PreviewGroup`）。
- 用：图片可能加载失败，需要兜底占位。
- 不用：图片仅作装饰、无需预览 → 用原生 `<img>` 更轻。
- 不用：需要上传 → 用 `Upload` 的 `picture-card`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `src` | 图片地址 | 缩略图与原图不同时用 `preview.src` |
| `width` / `height` | 尺寸 | 不给尺寸会导致加载前后布局跳动 |
| `preview` | `false` 关闭 / 对象配置 | `{ src, visible, onVisibleChange }` 可受控 |
| `fallback` | 加载失败的兜底图 | 用 data URI 或占位图 |
| `placeholder` | 加载中的占位节点 | 常配骨架或纯色块 |
| `Image.PreviewGroup` | 多图预览容器 | 子项数量多时用 `items` 传数组 |

## 使用规范
1. 具名导入 `import { Image } from 'antd'`，多图用 `Image.PreviewGroup` 属性访问。
2. 必须给 `width`/`height` 或外层固定容器尺寸，否则图片加载完成会推挤下方内容。
3. 缩略图与原图不同时用 `preview={{ src: original }}`，直接放大缩略图会糊。
4. 传 `fallback` 处理坏链，生产环境的 OSS 链接过期很常见。
5. `PreviewGroup` 里每一项都要有稳定 `key`，用索引在增删图后预览会串图。
6. 受控预览时 `visible` 与 `onVisibleChange` 必须配对，只给其一会导致预览关不掉。

## 反例
```tsx
// 错误：未给尺寸导致布局跳动；预览直接放大缩略图
<Image src={thumb} preview />
```

## 示例
```tsx
import { Image } from 'antd';

type Attachment = { id: string; thumb: string; origin: string; name: string };

export function AttachmentGallery({ files }: { files: Attachment[] }) {
  return (
    <Image.PreviewGroup
      items={files.map((f) => ({ src: f.origin, alt: f.name }))}
    >
      {files.map((f) => (
        <Image
          key={f.id}
          src={f.thumb}
          alt={f.name}
          width={96}
          height={96}
          style={{ objectFit: 'cover', borderRadius: 8, marginRight: 8 }}
          preview={{ src: f.origin }}
        />
      ))}
    </Image.PreviewGroup>
  );
}
```
