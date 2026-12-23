---
skill: antd-mobile
title: SafeArea
category: 通用
names: [SafeArea]
summary: 为刘海屏与手势条留出安全区占位，替代写死的 padding
---

# `SafeArea`

> 返回目录：[index.md](../index.md)

## 用途
在支持 `viewport-fit=cover` 的机型上为顶部刘海与底部手势条留出空间，避免固定底栏、TabBar、悬浮按钮被系统 UI 覆盖。它以一块自适应高度的占位元素实现，内部使用 `env(safe-area-inset-*)` 变量。与手写 `padding-bottom` 相比，它在无刘海机型上高度自动为 0，不会白白留白。

## 何时使用 / 何时不用
- 用：底部固定操作栏（「立即购买」「提交」）下方，保证按钮不被手势条压住。
- 用：`TabBar` 固定在底部时，在其内部或下方补一块占位。
- 用：顶部全屏沉浸式页面，需要给状态栏留高度。
- 不用：页面本身不 `fixed` 且内容可滚动，滚动到底部时内容会被浏览器自动避让，不需要额外占位。
- 不用：已经给容器写了 `padding-bottom: env(safe-area-inset-bottom)` 的地方重复加，会多出一倍空白。
- 不用：在不支持该变量的旧机型上指望它撑出固定高度，需要时用 CSS 变量兜底 `max(env(...), 12px)`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `position` | `top` / `bottom` | 默认 `top`；底部固定栏必须显式写 `bottom` |
| `className` / `style` | 自定义样式 | 只用来自定义背景色，不要写死高度覆盖安全区 |

## 使用规范
1. `index.html` 的 viewport 必须包含 `viewport-fit=cover`，否则 `env(safe-area-inset-*)` 恒为 0，`SafeArea` 不生效。
2. 入口引入 `antd-mobile/es/global`，确保全局变量兜底值可用。
3. 固定在底部的操作栏写成「内容 + `<SafeArea position="bottom" />`」两段结构，或直接给栏体加 `padding-bottom: env(safe-area-inset-bottom)`，二选一，禁止两者叠加。
4. 底部栏若自身有背景色，`SafeArea` 要放在同一背景容器内，否则会出现一条白色缝隙。
5. 键盘弹起时安全区变量不变，但固定底栏会被键盘顶起，需要配合 `visualViewport` 监听隐藏底栏，否则输入区被挡。
6. 不要把 `SafeArea` 用在 `position: absolute` 且没有 `bottom: 0` 的元素上，占位会跑到文档流里造成多余空白。
7. 全屏滚动容器（`height: 100%` + `overflow: auto`）内的最后一个元素要留 `padding-bottom` 等于底栏高度加安全区，`SafeArea` 放在滚动容器外。

## 反例
```tsx
// 错误：写死 20px，刘海屏手势条压住按钮；且与 SafeArea 叠加出现双倍空白
<div style={{ position: 'fixed', bottom: 0, paddingBottom: 20 }}>
  <Button block color="primary">提交</Button>
  <SafeArea position="bottom" />
</div>
```

## 示例
```tsx
import { Button, SafeArea } from 'antd-mobile';

export function ProductDetail() {
  return (
    <div style={{ paddingBottom: 'calc(56px + env(safe-area-inset-bottom))' }}>
      {/* 详情内容，底部留出操作栏高度 */}
      <ProductInfo />

      {/* 固定操作栏：背景色与安全区同容器，只加一次安全区 */}
      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          background: '#fff',
          borderTop: '1px solid var(--adm-color-border)',
        }}
      >
        <div style={{ padding: '8px 12px' }}>
          <Button block color="primary" size="large">立即购买</Button>
        </div>
        {/* 手势条占位，无刘海机型自动为 0 */}
        <SafeArea position="bottom" />
      </div>
    </div>
  );
}
```
