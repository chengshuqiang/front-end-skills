---
skill: ant-design-mini
title: Grid
category: 布局
names: [Grid]
summary: 九宫格功能入口，columns 固定列数统一子项高度，超过十项改用 List
---

# `Grid`

> Ant Design Mini（ant-design-mini）· 分类：布局
> 返回目录：[index.md](../index.md)

## 用途

把平级的快捷入口排成等宽九宫格（金刚区）：首页功能入口、订单状态入口、工具集合。`columns` 固定列数，子项高度由组件统一，避免手写 flex 换行时最后一行错位。

## 何时使用 / 何时不用

**用**
- 首页顶部 4~8 个功能入口，图标 + 文字扁平排列。
- 订单页"待付款/待发货/待收货/退款"状态入口。
- 工具型页面的等权操作集合。

**不用**
- 入口超过 10 个或需要分组：改用 `List`，九宫格太多会变成"图标墙"。
- 入口有主次之分：改用 `Card` + 单独按钮突出主操作。
- 需要横向滚动的一排入口：改用 `scroll-view` + flex。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `columns` | 每行列数，如 3 / 4 / 5 | 固定值，不随屏宽变化 |
| `items` | 入口数组，含文案与图标 | 图标字段与 `Icon` 的 `type` 对齐 |
| `onTap` | 子项点击回调 | 通过 `e.currentTarget.dataset` 取索引 |
| `custom-class` | 业务类名 | 需配合 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-grid": "antd-mini/es/Grid/index"`，若子项图标用 `Icon`，同页也要声明 `ant-icon`。
2. `columns` 用固定值（3 或 4），不要按屏宽动态计算，窄屏（iPhone SE）上 5 列文字必换行。
3. 子项文案统一 2~4 字，超长文案要截断，否则同一行高度以最高项为准，其他项被拉出空白。
4. 点击回调里用 `e.currentTarget.dataset.index` 取索引再查 `items`，不要用 `e.target`（会拿到内部节点）。
5. `items` 用 `a:for` 渲染自定义子项时，给每个子项固定高度，避免图标缺失时高度塌陷。
6. 角标（未读数）不要在 `Grid` 内部手写定位，改用 `Badge` 包住图标，两端定位基准更稳定。
7. 图标资源优先用内置 `Icon`，用图片时尺寸固定为 2 倍图，微信端会按设备像素比缩放。

## 反例

```js
// 错误：按屏宽算列数，窄屏上 5 列文字换行、点击区过小
const columns = Math.floor(windowWidth / 140);
this.setData({ columns });
```

```xml
<!-- 错误：用 e.target 取索引，点到文字/图标时拿到的是内部节点，索引为 undefined -->
<ant-grid items="{{entries}}" onTap="onTap" />
<!-- onTap(e) { const i = e.target.dataset.index; } -->
```

## 示例

```xml
<!-- pages/home/index.axml -->
<ant-card title="我的订单" extra="全部订单">
  <ant-grid columns="{{4}}" items="{{orderEntries}}" onTap="onOrderTap" />
</ant-card>
```

```js
// pages/home/index.js
Page({
  data: {
    // 文案统一 2~4 字，图标名以安装版本图标表为准
    orderEntries: [
      { title: '待付款', icon: 'PayOutline' },
      { title: '待发货', icon: 'GiftOutline' },
      { title: '待收货', icon: 'TruckOutline' },
      { title: '退款', icon: 'RefundOutline' },
    ],
  },
  onOrderTap(e) {
    const index = e.currentTarget.dataset.index;
    const entry = this.data.orderEntries[index];
    my.navigateTo({ url: `/pages/order/index?status=${index}` });
  },
});
```
