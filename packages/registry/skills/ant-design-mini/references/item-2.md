---
skill: ant-design-mini
title: 图片资源
category: 性能与分包
names: [图片资源]
summary: 列表图用小尺寸加懒加载，图标优先用内置 Icon，禁止大图与 base64 进主包
---

# `图片资源`

> Ant Design Mini（ant-design-mini）· 分类：性能与分包
> 返回目录：[index.md](../index.md)

## 用途

约定图片与图标资源的使用方式，控制包体积与首屏渲染成本：列表图走 CDN + 小尺寸 + 懒加载，图标优先用 `Icon` 内置图标集，避免把大图、base64 塞进主包。

## 何时使用 / 何时不用

**用**
- 列表、卡片中的图片资源（商品图、头像、封面）。
- 图标类元素（箭头、状态、操作入口）。
- 需要控制首屏渲染成本的长列表。

**不用**
- 需要变色/变尺寸的简单图形：用 `Icon`，不要切多套图片。
- 引导插画等大图：放 CDN，按需加载，必要时用低分辨率占位。
- 一次性装饰图案：考虑用 CSS 背景或纯色块替代。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `image` 的 `mode` | `aspectFill` / `widthFix` 等 | 列表缩略图用 `aspectFill` 防变形 |
| `lazy-load` | 图片懒加载 | 列表图建议开启 |
| `src` | 图片地址（建议 CDN + 尺寸参数） | 不要传原图 |
| `Icon.type` | 内置图标名 | 以安装版本图标表为准 |

## 使用规范

1. 列表图片使用 CDN 缩略参数（如 `?w=200`），不要直接使用原图；原图是列表滚动卡顿的首要原因。
2. 图标优先用 `Icon`：图片图标无法跟随主题变色，且在深色模式下需要额外准备资源。
3. 图片必须显式给宽高或按比例设置 `mode`，不给尺寸时首帧会撑开导致布局抖动。
4. 列表图开启懒加载（`lazy-load`），首屏只加载可视区内的图片。
5. 禁止把大图或 base64 写进 AXML/JS：base64 会让包体积暴涨且无法缓存，渲染还更慢。
6. 图片加载失败要有兜底（默认图/占位色块），否则列表会出现空白洞。
7. 头像等圆形图由服务端裁剪成正方形，前端只做圆角，避免多端裁切差异。
8. 两端对 `image` 的默认 `mode` 与缩放行为不同，比例敏感的场景必须显式设置 `mode`。

## 反例

```xml
<!-- 错误：直接用原图且不给尺寸，列表滚动卡顿且首帧抖动 -->
<image src="{{item.cover}}" />
```

```js
// 错误：把 base64 塞进 data 当列表图，包体积暴涨且每次渲染都重新解码
this.setData({ cover: 'data:image/png;base64,iVBORw0KGgo...' });
```

## 示例

```xml
<!-- pages/goods/index.axml：小尺寸 + 懒加载 + 固定宽高 -->
<view a:for="{{list}}" a:key="id" class="card">
  <image
    class="cover"
    src="{{item.cover}}?w=320&h=320"
    mode="aspectFill"
    lazy-load="{{true}}" />
  <view class="info">
    <text class="title">{{item.title}}</text>
    <view class="row">
      <ant-icon type="StarOutline" size="small" color="#ff8f1f" />
      <text class="score">{{item.score}}</text>
    </view>
  </view>
</view>
```

```css
/* pages/goods/index.acss：固定宽高，避免首帧撑开 */
.cover { width: 160rpx; height: 160rpx; border-radius: 12rpx; background: #f5f5f5; }
```
