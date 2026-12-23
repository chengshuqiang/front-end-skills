---
skill: ant-design-react
title: Anchor
category: 导航
names: [Anchor]
summary: 页内锚点导航，随滚动高亮当前位置，用于长文档与长表单分区跳转
---

# `Anchor`

> 返回目录：[index.md](../index.md)

## 用途
在长页面右侧（或左侧）生成一组页内跳转链接，滚动时自动高亮当前区块，例如设置页、长文档、帮助中心。视觉上是带左侧竖线的小号文字列表，当前项有高亮条。

## 何时使用 / 何时不用
- 用：单页内容很长，需要快速定位到某个分区。
- 用：需要滚动联动高亮（阅读进度感知）。
- 用：文档类的目录导航。
- 不用：跨页面的导航 → 用 `Menu`。
- 不用：同页内容只有两三块 → 直接排版更清爽。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | `{ key, href, title, children }[]` | `href` 用 `#id`，目标元素需有对应 id |
| `affix` | 是否吸顶 | 默认 `true`，容器已固定时置 `false` |
| `offsetTop` | 高亮判定的顶部偏移 | 有固定 Header 时要设为 Header 高度 |
| `targetOffset` | 点击后滚动到的位置偏移 | 用于让标题不被吸顶栏遮住 |
| `getContainer` | 滚动容器 | 内容区自己滚动时必配 |
| `onChange(currentActiveLink)` | 高亮变化回调 | 用于埋点或联动其他面板 |

## 使用规范
1. 具名导入 `import { Anchor } from 'antd'`，每一项的 `href` 必须与目标元素 `id` 完全一致。
2. 有吸顶 Header 时必须设 `offsetTop` 与 `targetOffset`，否则跳转后标题被遮住、高亮错位。
3. 内容区不是 `window` 滚动（如 `Layout.Content` 内滚动）时，用 `getContainer` 指向该滚动容器。
4. `items` 层级控制在三层以内，`children` 过多会把侧栏撑得很长。
5. 目标区块要有足够高度，过短的区块滚动时高亮会来回跳。
6. 锚点跳转会有浏览器默认的瞬时滚动，需要平滑效果时在容器上加 `scroll-behavior: smooth`。

## 反例
```tsx
// 错误：href 指向不存在的 id；内容区自己滚动却没配 getContainer，高亮永不更新
<Anchor items={[{ key: 'a', href: '#intro', title: '简介' }]} />
```

## 示例
```tsx
import { Anchor } from 'antd';
export function DocAnchor() {
  return (
    <Anchor
      affix={false}
      offsetTop={64}
      targetOffset={72}
      items={[
        { key: 'intro', href: '#intro', title: '产品简介' },
        { key: 'quick', href: '#quick', title: '快速开始' },
        {
          key: 'api',
          href: '#api',
          title: '接口说明',
          children: [
            { key: 'auth', href: '#auth', title: '鉴权' },
            { key: 'limit', href: '#limit', title: '限流' },
          ],
        },
      ]}
    />
  );
}
```
