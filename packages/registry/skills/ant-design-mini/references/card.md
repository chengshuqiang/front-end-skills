---
skill: ant-design-mini
title: Card
category: 布局
names: [Card]
summary: 信息分组卡片，用 title 与自定义内容区承载一组相关信息，禁止卡内嵌卡
---

# `Card`

> Ant Design Mini（ant-design-mini）· 分类：布局
> 返回目录：[index.md](../index.md)

## 用途

把一组相关信息收进带标题的白底圆角区块（订单信息、收货信息、结算明细）。通过 `title` 建立区块标题，用默认插槽放自定义内容，替代在各页面手写 `view` + 边框 + 圆角。

## 何时使用 / 何时不用

**用**
- 详情页需要把字段按主题分组（订单、物流、金额）。
- 首页模块化区块（"我的订单""推荐商品"）需要统一卡片样式。
- 块内需要自定义图表、富文本、自定义操作区时。

**不用**
- 单条条目列表（商品列表、消息列表）：改用 `List` + `ListItem`。
- 卡片内再分一组信息：改用 `Divider` 或不加分隔，禁止嵌套 `Card`。
- 只有一个字段的极简信息：直接文本展示，不要为一条信息套卡片。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `title` | 卡片标题文案 | 过长会截断，标题建议 ≤ 12 字 |
| `thumb` | 标题左侧小图 | 尺寸由组件控制，不要传大图 |
| `extra` | 标题右侧扩展文案/插槽 | 常放"查看全部"，需绑跳转 |
| `onTap` | 整卡点击回调 | 卡内有可点元素时易事件冒泡，需 `catchTap` |
| 默认插槽 | 卡片内容 | 内容自带内边距，不要再叠 padding |
| `custom-class` | 业务类名 | 需配合页面 json `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-card": "antd-mini/es/Card/index"`，不要写成 `antd-mini/es/Card`（缺 `index` 会解析失败）。
2. 禁止 `Card` 嵌套 `Card`：视觉上双边框叠阴影，且外边距叠加导致内容偏窄；卡内分组用 `Divider`。
3. `extra` 放"查看全部"时必须同时绑定跳转事件，只展示不可点属于交互缺陷。
4. 整卡可点时用 `onTap`，但卡内若有次要按钮，子元素要用 `catchTap` 阻止冒泡，否则点按钮会同时触发整卡跳转。
5. 卡片内图片使用 `image` 且给固定宽高与 `mode`，不传尺寸时微信端首帧会撑开导致抖动。
6. 卡片圆角、阴影、外边距统一走 `custom-class`，不要改 `node_modules` 里的组件样式。
7. 一屏超过 4 张卡时考虑合并分组，卡片堆叠会让页面失去层级重点。
8. 两端对卡片阴影（`box-shadow`）渲染不同，支付宝偏硬、微信偏柔，需双端对比再定值。

## 反例

```xml
<!-- 错误：Card 嵌套 Card，边框与内边距叠加，内容区被挤窄 -->
<ant-card title="订单信息"><ant-card title="收货人">张三</ant-card></ant-card>
```

```xml
<!-- 错误：整卡 onTap 跳转，卡内按钮未阻止冒泡，点按钮也跳走了 -->
<ant-card title="订单" onTap="onDetail"><ant-button onTap="onPay">去支付</ant-button></ant-card>
```

## 示例

```xml
<!-- pages/order-detail/index.axml -->
<ant-card title="订单信息" extra="查看全部" onTap="onDetail">
  <view class="row"><text>订单号</text><text>{{orderNo}}</text></view>
  <ant-divider />
  <view class="row"><text>下单时间</text><text>{{createTime}}</text></view>
  <!-- 卡内次要操作阻止冒泡，避免触发整卡跳转 -->
  <ant-button type="default" size="small" catchTap="onCopy">复制订单号</ant-button>
</ant-card>
```

```js
// pages/order-detail/index.js
Page({
  data: { orderNo: '', createTime: '' },
  onLoad(query) {
    // 只回填必要字段，避免整表 setData
    this.setData({ orderNo: query.orderNo || '' });
  },
  onDetail() { my.navigateTo({ url: `/pages/order/index?orderNo=${this.data.orderNo}` }); },
  onCopy() { my.setClipboard({ text: this.data.orderNo }); },
});
```
