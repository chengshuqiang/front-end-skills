---
skill: ant-design-mini
title: Mask
category: 反馈
names: [Mask]
summary: 自定义半透明遮罩层，用于引导与自定义浮层，能用 Popup 实现时不要手写
---

# `Mask`

> Ant Design Mini（ant-design-mini）· 分类：反馈
> 返回目录：[index.md](../index.md)

## 用途

提供一层半透明遮罩，用来隔离底层内容、把注意力集中到浮层上：自定义引导高亮、自定义下拉面板、非标准形态的浮层。`Popup` 已内置遮罩，只有在需要完全自定义布局时才单独使用 `Mask`。

## 何时使用 / 何时不用

**用**
- 自定义形态浮层（不贴边、非标准位置）需要遮罩配合。
- 新手引导需要挖空某块区域高亮时。
- 需要在遮罩上放少量自定义元素（提示文案、跳过按钮）。

**不用**
- 标准底部弹层、居中弹窗：直接用 `Popup` / `Dialog` / `Modal`，它们已含遮罩。
- 需要阻塞式确认：改用 `Dialog` 二次确认（`visible` + `footer` 按钮），或用原生 `my.confirm`。
- 仅为了让页面变暗：没有交互目的时不要加遮罩。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `visible` | 遮罩显示，受控 | 必须配 `onTap` 处理关闭 |
| `onTap` | 点击遮罩回调 | 需自行决定是否关闭浮层 |
| `style` | 背景色、透明度、层级 | 改层级优先用 `custom-class` |
| `custom-class` | 业务类名 | 需配合 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-mask": "antd-mini/es/Mask/index"`，与自定义浮层同页声明。
2. 能用 `Popup` 实现时不要手写 `Mask` + `position: fixed`：手写版本要自己处理层级、滚动穿透与安全区。
3. 遮罩出现时必须禁用底层滚动（`catchTouchMove` 或页面配置），否则滑动会带着底层内容一起滚。
4. `visible` 受控且提供关闭路径（点击遮罩或关闭按钮），不要让用户被遮罩困住。
5. 遮罩层级（`z-index`）要高于页面内所有 fixed 元素（自定义导航栏、底栏），否则会露出片段。
6. 遮罩上的自定义元素点击需 `catchTap` 阻止冒泡到遮罩，否则点元素会同时触发遮罩关闭。
7. 页面 `onUnload`/`onHide` 时关闭遮罩，避免切页后遮罩残留导致新页面不可操作。
8. 两端 `position: fixed` 相对视口的基准不同（是否包含自定义导航栏），全屏遮罩必须真机确认覆盖范围。

## 反例

```xml
<!-- 错误：遮罩出现后底层仍可滚动，滑动时内容在遮罩下面乱跑 -->
<ant-mask a:if="{{maskVisible}}" onTap="onClose" />
```

```xml
<!-- 错误：遮罩上的按钮没阻止冒泡，点按钮同时触发遮罩关闭 -->
<ant-mask visible="{{maskVisible}}" onTap="onClose">
  <view onTap="onSkip">跳过</view>
</ant-mask>
```

## 示例

```xml
<!-- pages/home/index.axml：自定义浮层 + 遮罩 -->
<view class="custom-panel" a:if="{{panelVisible}}">
  <view class="panel-body" catchTap="noop">自定义内容</view>
  <view class="panel-skip" catchTap="onSkip">跳过</view>
</view>
<ant-mask a:if="{{panelVisible}}" onTap="onClosePanel" custom-class="page-mask" />
```

```js
// pages/home/index.js：显隐受控，离开页面时关闭
Page({
  data: { panelVisible: false },
  onReady() { this.setData({ panelVisible: true }); },
  onClosePanel() { this.setData({ panelVisible: false }); },
  onSkip() { this.setData({ panelVisible: false }); this.markGuideDone(); },
  noop() {},
  markGuideDone() { my.setStorageSync({ key: 'guide_v2', data: true }); },
  onHide() { this.setData({ panelVisible: false }); },
});
```
