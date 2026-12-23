---
skill: ant-design-react
title: Carousel
category: 数据展示
names: [Carousel]
summary: 轮播容器，用于首页 Banner、引导图与需要自动切换的多图展示
---

# `Carousel`

> 返回目录：[index.md](../index.md)

## 用途
在固定区域内轮播多屏内容，例如首页 Banner、产品特性介绍、图片集。视觉上是一块带左右箭头与底部圆点的区域，可自动播放并循环切换。

## 何时使用 / 何时不用
- 用：需要在有限空间展示多张同权重的图（Banner）。
- 用：需要自动播放的图集。
- 用：步骤化的引导内容（配合手动切换）。
- 不用：内容需要用户对比 → 用 `Image.PreviewGroup` 或栅格并列。
- 不用：内容量小且可全部展示 → 直接铺开，轮播会隐藏信息。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `autoplay` | 自动播放 | 默认 `false`，开启要配 `autoplaySpeed` |
| `dots` | 底部指示点 | 移动端建议保留，便于感知可滑动 |
| `effect` | `scrollx` / `fade` | `fade` 与 `slidesToShow>1` 不兼容 |
| `afterChange(current)` | 切换完成回调 | 用于埋点或暂停其他动效 |
| `infinite` | 循环播放 | 关闭后首尾无过渡，需配箭头提示 |
| `ref` 的 `goTo(slide, noAnimation)` | 命令式跳转 | 需要外部按钮控制时用 |

## 使用规范
1. 具名导入 `import { Carousel } from 'antd'`，命令式控制用 `useRef<CarouselRef>`。
2. 容器必须有确定高度：图片绝对定位，父级不给高度会出现高度塌陷为 0。
3. 每个子项要带稳定 `key`，用索引会在切换数据后导致动画错位。
4. `autoplay` 在用户悬停时要暂停（默认已处理），但自定义交互按钮需手动 `goTo` 后重置计时。
5. 图片要设固定宽高比与 `objectFit: 'cover'`，不同尺寸图片混排会导致高度跳动。
6. 首屏可见内容不要只放在轮播里，避免用户不操作就看不到关键信息。

## 反例
```tsx
// 错误：父容器没有高度，图片绝对定位后整个轮播塌陷不可见
<Carousel autoplay><img src={a} /><img src={b} /></Carousel>
```

## 示例
```tsx
import { Carousel, Image } from 'antd';
import { useRef } from 'react';

type Banner = { id: string; url: string; alt: string };

export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const ref = useRef<{ goTo: (i: number) => void }>(null);
  return (
    <div style={{ width: 640, height: 240 }}>
      <Carousel ref={ref} autoplay autoplaySpeed={4000} dots>
        {banners.map((b) => (
          <div key={b.id}>
            <Image src={b.url} alt={b.alt} preview={false} height={240} style={{ objectFit: 'cover' }} />
          </div>
        ))}
      </Carousel>
      <button type="button" onClick={() => ref.current?.goTo(0)}>回到首屏</button>
    </div>
  );
}
```
