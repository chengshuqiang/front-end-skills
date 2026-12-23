---
skill: antd-mobile
title: Image
category: 数据展示
names: [Image]
summary: 统一的图片展示组件，lazy 懒加载配合 fit 控制裁切与占位
---

# `Image`

> 返回目录：[index.md](../index.md)

## 用途
替代原生 `<img>` 展示业务图片，内置占位、加载失败兜底、懒加载与裁切模式。移动端列表与详情页图片多、体积大，直接 `<img>` 直出会导致首屏带宽被拉满、布局抖动。`Image` 强制声明宽高，从结构上解决抖动问题。

## 何时使用 / 何时不用
- 用：列表、宫格、详情页里所有业务图片（商品图、封面图、Banner）。
- 用：首屏以下的图片，开 `lazy` 进入视口再加载。
- 用：需要固定比例容器并裁切（`fit="cover"`）的图。
- 用：需要加载失败兜底图的场景，配 `fallback`。
- 不用：装饰性背景图，用 CSS `background-image` 更合适。
- 不用：需要响应式多分辨率图（`srcset`），当前组件能力有限，用原生 `img` + `picture`。
- 不用：头像，改用 `Avatar`（有专门兜底与圆形裁切）。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `src` | 图片地址 | 必填；无图时业务侧要做空态判断 |
| `width` / `height` | 尺寸 | 必须显式给，否则无法预留空间会产生布局抖动 |
| `fit` | `fill` / `contain` / `cover` / `none` / `scale-down` | 封面类用 `cover`，图标类用 `contain` |
| `lazy` | 是否懒加载 | 首屏以下的图片必须开启 |
| `placeholder` | 加载中占位节点 | 放骨架色块或 `Skeleton`，避免白块突现 |
| `fallback` | 加载失败兜底 | 不配会留空白，影响信息完整性 |
| `alt` | 替代文本 | 无障碍与 SEO 需要，列表里不能省 |
| `onError` | 加载失败回调 | 用于埋点统计坏图，不要在此循环换源 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则占位与裁切容器的样式不生效，图片会溢出容器。
2. `width` / `height` 必填，配合容器 `aspect-ratio` 保证加载前后高度一致，避免列表跳动（CLS）。
3. 首屏以下图片一律 `lazy`；首屏首图（Banner）不要 `lazy`，否则出现白屏闪烁。
4. 图片必须走 CDN 并带规格参数（`?w=200&format=webp`），禁止直传原图，移动端流量与耗时都不可接受。
5. `fit="cover"` 用于封面裁切，`fit="contain"` 用于完整可见的图标/证书图，选错会裁掉关键信息。
6. 列表图片统一尺寸（如 88×88），尺寸不一会让行高参差，滚动时视觉抖动明显。
7. 长列表使用虚拟滚动时，`lazy` 的 IntersectionObserver 会在节点复用后重新挂载，注意不要手动缓存已加载状态。
8. 图片点击放大交给 `ImageViewer`，不要在 `Image` 上自己写缩放逻辑。

## 反例
```tsx
// 错误：不写宽高导致布局抖动；首屏以下大图不懒加载
<img src={item.cover} />
```

## 示例
```tsx
import { Image, List } from 'antd-mobile';

interface Goods { id: string; name: string; cover: string; price: string }

export function GoodsList({ goods }: { goods: Goods[] }) {
  return (
    <List>
      {goods.map((g) => (
        <List.Item
          key={g.id}
          description={g.price}
          prefix={
            // 显式宽高 + cover 裁切 + 懒加载 + 失败兜底
            <Image
              src={`${g.cover}?w=176&format=webp`}
              width={88}
              height={88}
              fit="cover"
              lazy
              alt={g.name}
              placeholder={<div style={{ width: 88, height: 88, background: 'var(--adm-color-fill-content)' }} />}
              fallback={<div style={{ width: 88, height: 88, background: 'var(--adm-color-fill-content)' }} />}
            />
          }
          arrow
        >
          {g.name}
        </List.Item>
      ))}
    </List>
  );
}
```
