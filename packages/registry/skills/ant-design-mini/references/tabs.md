---
skill: ant-design-mini
title: Tabs
category: 布局
names: [Tabs]
summary: 页内分栏切换，activeKey 受控配 onChange，页签超过五个需改可滚动形式
---

# `Tabs`

> Ant Design Mini（ant-design-mini）· 分类：布局
> 返回目录：[index.md](../index.md)

## 用途

同一页面内按内容分类切换：订单列表的"全部/待付款/待发货"、商品详情的"详情/参数/评价"。只切换面板内容，不跳转路由，选中项由 `activeKey`（部分版本为 `current`）受控。

## 何时使用 / 何时不用

**用**
- 2~5 个平级内容分组需要在页内切换。
- 切换后需要保留页面其他区域（筛选条、底部操作栏）。
- 各分组接口参数不同但结构一致。

**不用**
- 一级页面导航：改用 `TabBar`。
- 分组内容差异极大、需要独立路由与分享：改用独立页面。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `tabs` / `items` | 页签数组（标题、标识） | 字段名随版本不同 |
| `activeKey` | 当前选中标识 | 部分版本写作 `current` |
| `onChange` | 切换回调 | 回调里按标识加载数据 |
| `sticky` | 是否吸顶（版本支持） | 与滚动容器配合，需实测 |

## 使用规范

1. `usingComponents` 写 `"ant-tabs": "antd-mini/es/Tabs/index"`，面板内用到的组件在同页一起声明。
2. `activeKey` 必须受控并绑 `onChange`：只传 `tabs` 会出现"页签变了但内容没换"。
3. 只渲染当前面板（`a:if`）：`a:for` 全渲染会让 5 个面板同时发请求、同时占内存。
4. 切换后重置该面板的分页与滚动位置，首次加载做懒加载并缓存，来回切换不重复请求。
5. 页签标题 2~4 字，超过 5 个页签在窄屏会截断，必须改为可滚动形式。
6. 不要在 `Tabs` 内再叠 `TabBar`；两端吸顶的定位基准不同（相对页面或滚动容器），吸顶场景必须真机验证。

## 反例

```xml
<!-- 错误：只传 tabs 不绑 onChange，点击后高亮变了但内容不切换 -->
<ant-tabs tabs="{{tabs}}" />
```

```xml
<!-- 错误：5 个面板同时用 a:for 渲染，首屏并发 5 个请求 -->
<ant-tabs tabs="{{tabs}}" activeKey="{{activeKey}}" onChange="onTabChange">
  <view a:for="{{tabs}}"><ant-list items="{{lists[index]}}" /></view>
</ant-tabs>
```

## 示例

```xml
<!-- pages/order/index.axml：只渲染当前面板 -->
<ant-tabs tabs="{{tabs}}" activeKey="{{activeKey}}" onChange="onTabChange">
  <block a:if="{{activeKey === 'all'}}"><ant-list items="{{allList}}" /></block>
  <block a:if="{{activeKey === 'unpaid'}}"><ant-list items="{{unpaidList}}" /></block>
</ant-tabs>
```

```js
// pages/order/index.js：按需加载并缓存
Page({
  data: {
    tabs: [{ title: '全部', key: 'all' }, { title: '待付款', key: 'unpaid' }],
    activeKey: 'all', allList: [], unpaidList: [], loaded: {},
  },
  onLoad() { this.loadTab('all'); },
  onTabChange(key) {
    this.setData({ activeKey: key });
    if (!this.data.loaded[key]) this.loadTab(key);
  },
  async loadTab(key) {
    const res = await my.request({ url: `/api/order/list?status=${key}` });
    this.setData({ [`${key}List`]: res.data.list, [`loaded.${key}`]: true });
  },
});
```
