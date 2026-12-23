---
skill: ant-design-mini
title: TabBar
category: 布局
names: [TabBar]
summary: App 级底部导航，项数保持三到五项，不可放入滚动容器且需图标加文案
---

# `TabBar`

> Ant Design Mini（ant-design-mini）· 分类：布局
> 返回目录：[index.md](../index.md)

## 用途

App 级一级导航：首页、分类、购物车、我的。固定吸底、等分排列、图标加文案，通过 `current` 与 `onChange` 控制选中项，用于自定义外观或需要角标的场景。

## 何时使用 / 何时不用

**用**
- 3~5 个一级页面需要在底部常驻切换。
- 需要在图标上叠未读角标、动态文案。
- 原生 `tabBar` 无法满足外观（圆角浮层、自定义动效）。

**不用**
- 只需要基础底部导航：直接用 `app.json` 的原生 `tabBar`，性能与体验更好。
- 页面内的内容分类：改用 `Tabs`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `items` | 导航项数组（文案、图标） | 3~5 项，超过 5 项点击区过窄 |
| `current` | 当前选中项索引 | 受控，与页面路由保持同步 |
| `onChange` | 切换回调 | 回调里做 `redirectTo` / `switchTab` |
| `custom-class` | 业务类名 | 需 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-tab-bar": "antd-mini/es/TabBar/index"`，每个一级页面都要各自声明一份。
2. 组件版不能替代原生 `tabBar` 的页面保活：切换用 `redirectTo`，不要用 `navigateTo`（页面栈会越堆越深）。
3. `TabBar` 必须放在页面最外层、脱离滚动容器，放进 `scroll-view` 会随内容滚走。
4. 底部必须叠 `SafeArea` 或留 `env(safe-area-inset-bottom)`，否则 iPhone 上被 Home 条遮挡。
5. 图标与文案都要有，文案统一 2~3 字；角标用 `Badge` 包裹图标，不要手写绝对定位。
6. 从二级页返回时按当前路由重算 `current`；与原生 `tabBar` 混用会出现双层导航，必须二选一；两端吸底层级需双端回归。

## 反例

```js
// 错误：用 navigateTo 切换一级页面，页面栈越堆越深，返回行为异常
onChange(index) { my.navigateTo({ url: this.data.items[index].url }); }
```

```xml
<!-- 错误：TabBar 放在 scroll-view 内，滚动时一起滚走 -->
<scroll-view scroll-y><ant-tab-bar items="{{items}}" current="{{current}}" /></scroll-view>
```

## 示例

```xml
<!-- pages/home/index.axml：吸底 + 安全区 -->
<view class="page">
  <scroll-view scroll-y class="content"><slot /></scroll-view>
  <view class="tabbar-wrap">
    <ant-tab-bar items="{{tabItems}}" current="{{current}}" onChange="onTabChange" />
    <ant-safe-area />
  </view>
</view>
```

```js
// pages/home/index.js：一级页面切换保持栈深度
Page({
  data: {
    current: 0,
    tabItems: [
      { text: '首页', icon: 'HomeOutline' },
      { text: '分类', icon: 'AppOutline' },
      { text: '购物车', icon: 'ShoppingCartOutline' },
      { text: '我的', icon: 'UserOutline' },
    ],
  },
  onTabChange(index) {
    const routes = ['/pages/home/index', '/pages/category/index', '/pages/cart/index', '/pages/mine/index'];
    if (index === this.data.current) return;
    my.redirectTo({ url: routes[index] });
  },
});
```
