---
skill: antd-mobile
title: ImageViewer
category: 数据展示
names: [ImageViewer]
summary: 全屏查看大图的浮层，多图浏览用 ImageViewer.Multi 并支持手势缩放
---

# `ImageViewer`

> 返回目录：[index.md](../index.md)

## 用途
点击缩略图后全屏查看原图，支持双指缩放、拖动查看细节。`ImageViewer` 看单张，`ImageViewer.Multi` 看一组图（商品图集、聊天图片、证件照）。它解决了移动端「缩略图看不清必须放大」的核心诉求，并统一了关闭手势与遮罩行为。

## 何时使用 / 何时不用
- 用：商品图集、朋友圈九宫格、聊天图片的点击放大。
- 用：需要查看证件、票据、二维码等细节内容。
- 用：一次展示多张并可左右切换（`Multi` + `defaultIndex`）。
- 不用：图片本身就是页面主体且尺寸足够大，不需要再放大。
- 不用：需要放大的是文字内容，改用页面缩放或字号设置。
- 不用：需要裁剪、编辑、涂鸦等操作，改用专门的编辑器组件。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `image` | 单图地址 | `ImageViewer` 专用；多图用 `ImageViewer.Multi` |
| `visible` | 是否显示 | 受控，必须与点击缩略图的状态联动 |
| `onClose` | 关闭回调 | 必须绑定，否则用户无法退出全屏 |
| `maxZoom` | 最大缩放倍数 | 默认值以安装版本为准；证件类建议 `3` 左右 |
| `Multi` `images` | 图片地址数组 | 与 `defaultIndex` 配合定位初始图 |
| `Multi` `defaultIndex` | 初始显示第几张 | 点击第 3 张时必须传 `2`，否则总是从第一张开始 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则图片缩放容器的 `touch-action` 与过渡不生效，手势会失效。
2. 打开大图时要锁住页面滚动（`document.body.style.overflow = 'hidden'`），关闭后在 `afterClose` 里恢复，否则背景会跟着滑。
3. 不要在弹层里再开 `ImageViewer` 形成两层遮罩，弹层内的图片建议用 `Popup` 内嵌或直接跳独立预览页。
4. `Multi` 的 `defaultIndex` 必须与点击的图下标一致，这是最常见的错位来源（从第 2 张点进去显示第 1 张）。
5. 大图体积必须控制（服务端出 webp / 长边 1280），直接给原图会在弱网下长时间白屏。
6. 缩放层与横滑手势会冲突，浏览多图时避免在图片上叠加自定义 `touchmove` 逻辑。
7. 关闭后要恢复页面滚动位置与状态，避免用户回到列表时停留在错位位置。
8. 图片加载失败要有占位与提示，不要留全黑屏让用户以为卡死。

## 反例
```tsx
// 错误：没有 onClose 关不掉；Multi 忘记传 defaultIndex，永远从第一张开始
<ImageViewer.Multi images={images} visible={open} />
```

## 示例
```tsx
import { Image, ImageViewer } from 'antd-mobile';
import { useState } from 'react';

export function GoodsGallery({ images }: { images: string[] }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  return (
    <>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
        {images.map((src, i) => (
          <div
            key={src}
            onClick={() => {
              setIndex(i);      // 记录点击的下标
              setOpen(true);
              // 锁住背景滚动
              document.body.style.overflow = 'hidden';
            }}
          >
            <Image src={src} width={88} height={88} fit="cover" lazy />
          </div>
        ))}
      </div>

      <ImageViewer.Multi
        images={images}
        defaultIndex={index}   // 与点击下标一致，避免错位
        visible={open}
        maxZoom={3}
        onClose={() => setOpen(false)}
        afterClose={() => {
          document.body.style.overflow = '';  // 关闭后恢复滚动
        }}
        onIndexChange={setIndex}
      />
    </>
  );
}
```
