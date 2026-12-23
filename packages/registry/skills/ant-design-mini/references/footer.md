---
skill: ant-design-mini
title: Footer
category: 通用
names: [Footer]
summary: 页面底部说明与版权协议区，不承载主操作按钮，固定底栏需另配安全区
---

# `Footer`

> Ant Design Mini（ant-design-mini）· 分类：通用
> 返回目录：[index.md](../index.md)

## 用途

页面末尾的弱信息区：版权声明、备案号、协议与客服入口、"没有更多了"等说明文案。用统一样式降低次要信息的视觉权重，避免主内容区尾部突然出现大段说明。

## 何时使用 / 何时不用

**用**
- 关于页、设置页、登录页底部的版权与版本号展示。
- 列表加载完后的"到底了"提示。
- 登录/支付页底的协议入口（可点开跳转）。

**不用**
- 放主操作按钮（"立即购买"）：改用固定底栏 + `Button`。
- 需要吸底且随滚动固定：改用自己写的 fixed 容器 + `SafeArea`。
- 替代空态提示：改用 `Empty`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| 默认插槽 | 说明文案、协议入口 | 只放弱文案，不放主操作 |
| `style` | 内联样式，调字号与上下留白 | 字号不要小于 20rpx |
| `custom-class` | 业务类名 | 需配合 `styleIsolation: 'apply-shared'` |
| `onTap` | 容器点击回调 | 协议链接绑在子 `text`/`view` 上 |

## 使用规范

1. `usingComponents` 写 `"ant-footer": "antd-mini/es/Footer/index"`，随页面所在分包引入。
2. 页面底部已有固定操作栏时，`Footer` 要放在滚动区内，不要让 `Footer` 吸底与操作栏重叠。
3. 协议链接必须可点击并跳转真实页面，仅展示文字不绑定事件属合规风险。
4. 版权年份与版本号从 `data` 注入，不要写死在模板里；发版后忘记更新是常见线上问题。
5. 底部留白必须包含安全区，可直接在 `Footer` 的 `custom-class` 里写 `padding-bottom: calc(24rpx + env(safe-area-inset-bottom))`，与两端核对生效情况。
6. `Footer` 内的文字对比度不要过低，微信部分机型小字号加浅灰在户外几乎不可读。

## 反例

```xml
<!-- 错误：把主操作按钮放进 Footer，视觉权重混乱且离安全区太近 -->
<ant-footer><ant-button type="primary" size="large">立即支付</ant-button></ant-footer>
```

```js
// 错误：版本号写死在模板里，发版后页面显示旧版本
// <ant-footer>v1.0.0</ant-footer>
```

## 示例

```xml
<!-- pages/about/index.axml -->
<ant-footer custom-class="page-footer">
  <view>© {{year}} 某某科技 · v{{version}}</view>
  <view class="links">
    <text onTap="onOpenTerms">用户协议</text>
    <text onTap="onOpenPrivacy">隐私政策</text>
  </view>
</ant-footer>
```

```js
// pages/about/index.js
Page({
  data: { year: new Date().getFullYear(), version: '' },
  onLoad() {
    // 版本号取运行时配置，避免写死
    this.setData({ version: my.getAppBaseInfo ? my.getAppBaseInfo().version : '' });
  },
  onOpenTerms() { my.navigateTo({ url: '/pages/webview/index?type=terms' }); },
  onOpenPrivacy() { my.navigateTo({ url: '/pages/webview/index?type=privacy' }); },
});
```
