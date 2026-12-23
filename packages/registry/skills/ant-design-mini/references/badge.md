---
skill: ant-design-mini
title: Badge
category: 数据展示
names: [Badge]
summary: 未读数与状态点标记，数字超上限由业务截断为 99+，不要当装饰色块使用
---

# `Badge`

> Ant Design Mini（ant-design-mini）· 分类：数据展示
> 返回目录：[index.md](../index.md)

## 用途

在图标或文字右上角标记数量与状态：未读消息数、购物车件数、待办提示。它解决的是"在有限空间里表达还有一个待处理对象"的问题，超过上限时按业务规则截断为 `99+`。

## 何时使用 / 何时不用

**用**
- 图标上的未读数（消息、购物车、待办）。
- 纯状态点（有新内容但不需要计数）。
- 数字需要截断（`99+`）以避免撑破布局。

**不用**
- 表达状态文案（"已支付""已关闭"）：改用 `Tag`。
- 大面积色块装饰：`Badge` 是标记不是容器。
- 需要点击查看详情：外层必须是可点容器，`Badge` 自身不承载跳转语义。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `count` | 数字标记值 | 0 时通常不显示，以安装版本为准 |
| `overflowCount` | 超过该值显示为 `N+` | 常用 99，属性名以安装版本为准 |
| `dot` | 只显示小圆点，不带数字 | 与 `count` 互斥 |
| 默认插槽 | 被标记的图标/文字 | 定位依赖插槽内容尺寸 |
| `custom-class` | 业务类名 | 需配合 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-badge": "antd-mini/es/Badge/index"`，包裹 `ant-icon` 时两个都要声明。
2. 截断规则由业务决定：`count > 99` 时传 `99` 并把展示文案改为 `99+`，不要让组件显示 `100` 撑破布局。
3. `count` 为 `0` 时要么不渲染 `Badge`（`a:if`），要么确认版本默认隐藏；显示 `0` 会让用户误以为有未读。
4. 数字来源是接口时，要处理 `undefined`/负值，先归一化再传入，避免出现 `NaN` 或 `-1`。
5. `Badge` 必须包裹具体内容（图标/文字），直接放在空 `view` 上会定位到不可预期位置。
6. 角标位置依赖插槽元素尺寸，图标尺寸变化后要重新确认偏移，两端默认偏移量不同。
7. 角标数量变化频繁时只更新对应字段 `this.setData({ 'badge.unread': n })`，不要整块回写。
8. 不要把角标与 `Grid` 内部绝对定位手写混用，改用 `Badge` 包裹图标，定位更稳。

## 反例

```xml
<!-- 错误：count 直接用接口原始值，1000 条未读把图标布局撑破 -->
<ant-badge count="{{unread}}"><ant-icon type="MessageOutline" /></ant-badge>
```

```xml
<!-- 错误：没有已读时仍渲染 count=0，用户以为还有未读 -->
<ant-badge count="{{unread}}"><ant-icon type="MessageOutline" /></ant-badge>
```

## 示例

```xml
<!-- pages/mine/index.axml：数量归一化后再传入 -->
<view class="entry" onTap="onOpenMessage">
  <ant-badge a:if="{{badgeText}}" count="{{badgeCount}}" overflowCount="{{99}}">
    <ant-icon type="MessageOutline" size="medium" />
  </ant-badge>
  <text class="label">{{badgeText}}</text>
</view>
```

```js
// pages/mine/index.js：0 不展示，超过 99 显示 99+
Page({
  data: { badgeCount: 0, badgeText: '' },
  onShow() { this.refreshUnread(); },
  async refreshUnread() {
    const res = await my.request({ url: '/api/message/unread' });
    const n = Math.max(Number(res.data.count) || 0, 0);
    this.setData({
      badgeCount: n > 99 ? 99 : n,
      badgeText: n === 0 ? '' : (n > 99 ? '99+' : String(n)),
    });
  },
  onOpenMessage() { my.navigateTo({ url: '/pages/message/index' }); },
});
```
