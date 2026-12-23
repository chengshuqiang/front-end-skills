---
skill: ant-design-mini
title: Modal
category: 反馈
names: [Modal]
summary: 带标题与自定义内容的模态框，visible 受控，同一流程不与 Dialog 混用
---

# `Modal`

> Ant Design Mini（ant-design-mini）· 分类：反馈
> 返回目录：[index.md](../index.md)

## 用途

居中展示的模态框：活动弹窗、版本更新提示、需要自定义内容结构的说明框。相比 `Dialog`，它更适合把内容（图片、列表、自定义按钮组）写进模板而不是靠参数拼装。

## 何时使用 / 何时不用

**用**
- 内容需要自定义结构（图片 + 文案 + 两个按钮）的弹窗。
- 需要与页面 data 强耦合的模态（勾选"今日不再提示"）。
- 版本更新、活动推广这类非破坏性弹窗。

**不用**
- 简单二次确认：改用 `Dialog` 二次确认（`visible` + `footer` 按钮），或用原生 `my.confirm`。
- 长内容或表单：改用 `Popup`，居中小屏弹窗放不下。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `visible` | 弹窗显示，受控 | 必须配 `onClose` |
| `title` / `content` | 标题与正文 | 正文过长会内部滚动 |
| `primaryButtonText` | 主按钮文案 | 与 `onPrimaryButtonTap` 配对 |
| `secondaryButtonText` | 次按钮文案 | 与 `onSecondaryButtonTap` 配对 |
| `onClose` | 关闭回调 | 蒙层点击与关闭图标走这里 |
| 默认插槽 | 自定义内容区 | 复杂内容优先用插槽 |

## 使用规范

1. `usingComponents` 写 `"ant-modal": "antd-mini/es/Modal/index"`，与页面同包声明。
2. 同一业务流程只用一种确认形态：`Dialog` 与 `Modal` 混用会导致按钮位置与文案风格不一致。
3. `visible` 的三条关闭路径（主按钮、次按钮、蒙层/关闭图标）都要能置 false。
4. 主按钮回调里若发请求，要加 `loading` 或标志位防重复，模态框不会自动拦截。
5. 弹窗内容不要依赖页面滚动位置；长内容改用 `Popup`。
6. "今日不再提示"要持久化（本地存储 + 内容版本号）；页面 `onUnload` 置 false 避免残留；有自定义标题栏时需双端验证遮挡。

## 反例

```xml
<!-- 错误：只处理了主按钮，点蒙层关不掉弹窗，用户被困住 -->
<ant-modal visible="{{visible}}" title="版本更新" onPrimaryButtonTap="onUpdate" />
```

## 示例

```xml
<!-- pages/home/index.axml -->
<ant-modal visible="{{updateVisible}}" title="发现新版本"
  primaryButtonText="立即更新" secondaryButtonText="稍后"
  onPrimaryButtonTap="onUpdate" onSecondaryButtonTap="onLater" onClose="onCloseModal">
  <view class="modal-body">
    <text>{{updateDesc}}</text>
    <view class="never-tip" onTap="onToggleNever">
      <ant-checkbox checked="{{neverTip}}" onChange="onNeverChange" />今日不再提示
    </view>
  </view>
</ant-modal>
```

```js
// pages/home/index.js
Page({
  data: { updateVisible: false, updateDesc: '', neverTip: false },
  onPrimaryButtonTap() {
    this.setData({ updateVisible: false });
    my.navigateTo({ url: '/pages/webview/index?type=update' });
  },
  onSecondaryButtonTap() { this.setData({ updateVisible: false }); },
  onCloseModal() { this.setData({ updateVisible: false }); },
  onNeverChange(checked) { this.setData({ neverTip: checked }); },
  onToggleNever() { this.setData({ neverTip: !this.data.neverTip }); },
  onUnload() { this.setData({ updateVisible: false }); },
});
```
