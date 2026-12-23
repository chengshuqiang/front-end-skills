---
skill: ant-design-mini
title: Popover
category: 反馈
names: [Popover]
summary: 气泡提示与快捷操作浮层，点击触发而非 hover，贴边时要选向内方向
---

# `Popover`

> Ant Design Mini（ant-design-mini）· 分类：反馈
> 返回目录：[index.md](../index.md)

## 用途

在被点击元素旁弹出小气泡，放说明文案或 2~4 个快捷操作：字段解释（"什么是履约保证金"）、行内快捷菜单。小程序没有 hover，所有气泡都必须由点击触发。

## 何时使用 / 何时不用

**用**
- 表单标签的说明补充，避免正文塞满解释文字。
- 列表行右侧"更多"的小菜单（2~4 项）。
- 需要紧贴被点击元素的轻量提示。

**不用**
- 动作超过 4 个：改用 `ActionSheet` 或 `Popup`。
- 需要用户确认或输入：改用 `Dialog` 二次确认（`visible` + `footer` 按钮）或 `Popup`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `content` | 气泡内容 | 支持插槽自定义，字段以安装版本为准 |
| `placement` | `top` / `bottom` / `left` / `right` | 贴边时选向内方向 |
| `visible` | 显示状态 | 受控时配 `onVisibleChange` |
| `onVisibleChange` | 显隐变化回调 | 点击外部区域也会触发 |
| 默认插槽 | 触发元素 | 触发元素尺寸影响气泡定位 |

## 使用规范

1. `usingComponents` 写 `"ant-popover": "antd-mini/es/Popover/index"`，与页面同包声明。
2. 小程序无 hover，禁止写 hover 触发逻辑，统一用点击切换并提供关闭方式。
3. 靠近屏幕边缘时选向内方向（右侧元素用 `left`），否则气泡被裁切或超出可视区。
4. 内容控制在 2 行以内，超过后需滚动，应改用 `Popup`。
5. 同一页面只允许一个气泡展开：多个 `Popover` 用同一个 `activeKey` 控制，否则会叠在一起。
6. 气泡内操作点击后先关气泡再跳转；气泡会被 `scroll-view` 裁剪且滚动后不跟随，长列表内不要放气泡菜单。

## 反例

```xml
<!-- 错误：依赖 hover 触发，小程序无 hover 事件，气泡永远不出现 -->
<ant-popover content="说明文案"><view onMouseEnter="onShow">?</view></ant-popover>
```

```xml
<!-- 错误：列表每行一个 Popover 且各自受控，多点几下同时展开多个气泡 -->
<ant-popover a:for="{{list}}" content="{{item.tip}}" visible="{{item.visible}}" />
```

## 示例

```xml
<!-- pages/apply/index.axml -->
<view class="label-row">
  <text>履约保证金</text>
  <ant-popover content="签约后 7 个工作日内原路退回" placement="top"
    visible="{{tipVisible}}" onVisibleChange="onTipChange">
    <ant-icon type="QuestionCircleOutline" size="small" />
  </ant-popover>
</view>
```

```js
// pages/apply/index.js：同一页面只允许一个气泡展开
Page({
  data: { tipVisible: false },
  onTipChange(visible) { this.setData({ tipVisible: visible }); },
});
```
