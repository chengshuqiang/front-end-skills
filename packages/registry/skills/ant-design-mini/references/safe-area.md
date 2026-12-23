---
skill: ant-design-mini
title: SafeArea
category: 通用
names: [SafeArea]
summary: iPhone 底部安全区占位，放在固定底栏之后，替代写死 padding 的做法
---

# `SafeArea`

> Ant Design Mini（ant-design-mini）· 分类：通用
> 返回目录：[index.md](../index.md)

## 用途

为全面屏 iPhone 的底部横条预留占位，避免固定底栏按钮被系统手势区遮挡。放在固定底栏之后（或作为底栏内最后一个元素），按设备实际安全区高度自动撑开。

## 何时使用 / 何时不用

**用**
- 页面有 fixed 底部操作栏（结算、提交、加购）时。
- 自定义 `TabBar` 吸底时，作为最后一项占位。
- 底部弹层（`Popup` position="bottom"）内容贴底时。

**不用**
- 普通滚动页面底部：内容会自动滚动到底，不需要额外占位。
- 顶部状态栏：`SafeArea` 不处理状态栏，需用页面配置或自定义导航栏。
- 用写死 `padding-bottom: 20px` 替代：不同机型安全区高度不同，会过高或不足。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `position` | 占位方向（部分版本支持） | 不传时按底部安全区处理，以安装版本为准 |
| `style` | 内联样式，可叠加背景色 | 背景要与底栏一致，否则露出白条 |
| `custom-class` | 业务类名 | 需配合 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-safe-area": "antd-mini/es/SafeArea/index"`，与底栏放在同一页面组件中声明。
2. `SafeArea` 必须放在固定底栏内部或紧随其后，放在页面最外层末尾无效——它只占位，不改变 fixed 元素位置。
3. 底栏本身用 `padding-bottom: constant(safe-area-inset-bottom)` 时不要再叠 `SafeArea`，会双倍留白。
4. 底栏背景色要覆盖到 `SafeArea` 上，且与底栏同色，否则安全区会露出页面底色。
5. 微信与支付宝对 `env()` / `constant()` 的支持情况不同，两端都要在真机（带 Home 条机型）上确认，不能只看模拟器。
6. 键盘弹起时底栏会上移，`SafeArea` 会随之移动，输入类页面需要额外处理键盘顶起与安全区的叠加。

## 反例

```xml
<!-- 错误：SafeArea 放在页面最后但底栏是 fixed，占位在文档流里，底部仍被遮挡 -->
<view class="content">...</view><ant-safe-area />
<view class="fixed-bar"><ant-button type="primary">提交</ant-button></view>
```

```css
/* 错误：写死 20px，带 Home 条机型上仍被遮住一半 */
.fixed-bar { padding-bottom: 20px; }
```

## 示例

```xml
<!-- pages/cart/index.axml：底栏内嵌 SafeArea，背景同色 -->
<scroll-view scroll-y class="content">
  <ant-list items="{{items}}" />
</scroll-view>

<view class="fixed-bar">
  <view class="bar-inner">
    <text class="total">合计 ¥{{total}}</text>
    <ant-button type="primary" onTap="onCheckout">去结算</ant-button>
  </view>
  <ant-safe-area custom-class="bar-safe" />
</view>
```

```css
/* pages/cart/index.acss */
.fixed-bar { position: fixed; left: 0; right: 0; bottom: 0; background: #fff; }
.bar-safe { background: #fff; }
```
