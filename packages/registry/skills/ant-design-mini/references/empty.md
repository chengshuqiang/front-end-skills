---
skill: ant-design-mini
title: Empty
category: 数据展示
names: [Empty]
summary: 列表与搜索空态占位，文案需区分无数据与筛选无结果并给出下一步操作
---

# `Empty`

> Ant Design Mini（ant-design-mini）· 分类：数据展示
> 返回目录：[index.md](../index.md)

## 用途

列表没有数据时的占位区：新用户还没有订单、搜索无结果、筛选条件太苛刻。好的空态不只说"暂无数据"，而要说明原因并给出可执行的下一步。

## 何时使用 / 何时不用

**用**
- 列表接口返回空数组且已完成加载（非加载中）。
- 搜索/筛选后结果为空，需要提示修改条件。
- 新用户首次进入、需要引导去创建内容。

**不用**
- 数据加载中：改用 `Loading` 或 `Skeleton`。
- 请求失败：用错误态 + 重试按钮，不要把失败说成"暂无数据"。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `title` | 空态主文案 | 说清原因，如"还没有订单" |
| `description` | 补充说明 | 一句话指引下一步 |
| 插槽 | 自定义图片/操作区 | 插槽名以安装版本为准 |
| `onTap` | 容器点击回调 | 操作按钮绑在插槽内元素上 |

## 使用规范

1. `usingComponents` 写 `"ant-empty": "antd-mini/es/Empty/index"`，与列表页同包声明。
2. 必须区分三种文案：从未有数据（"去逛逛"）、筛选无结果（"试试放宽条件"）、搜索无结果（"没找到与 XX 相关的商品"）。
3. 渲染条件要包含已加载完成：`!loading && list.length === 0`，否则首屏会闪一下空态。
4. 空态必须给下一步操作（跳转或清除筛选），只展示插画等于把用户留在死胡同。
5. 不要自造空态图，用组件默认图或统一 CDN 图，保持各页面风格一致。
6. 分页列表只在第一页为空时展示空态，第二页为空显示"没有更多了"；容器高度用 `flex: 1` + 最小高度，不要写死整屏，否则与筛选条、底栏重叠。

## 反例

```xml
<!-- 错误：没有判断加载态，首屏先闪一下"暂无数据"再出列表 -->
<ant-empty a:if="{{!list.length}}" title="暂无数据" />
```

## 示例

```xml
<!-- pages/order/index.axml -->
<ant-skeleton a:if="{{loading}}" loading="{{true}}" rows="{{4}}" />
<ant-empty a:elif="{{list.length === 0}}" title="{{emptyTitle}}" description="{{emptyDesc}}">
  <ant-button type="primary" size="small" onTap="onEmptyAction">{{emptyAction}}</ant-button>
</ant-empty>
<ant-list a:else items="{{list}}" />
```

```js
// pages/order/index.js：区分空态原因
Page({
  data: { loading: true, list: [], hasFilter: false, emptyTitle: '', emptyDesc: '', emptyAction: '' },
  async loadList() {
    this.setData({ loading: true });
    try {
      const res = await my.request({ url: '/api/order/list' + (this.data.hasFilter ? '?status=unpaid' : '') });
      const list = res.data.list || [];
      const empty = list.length === 0;
      this.setData({
        list,
        emptyTitle: empty ? (this.data.hasFilter ? '没有符合条件的订单' : '还没有订单') : '',
        emptyDesc: empty ? (this.data.hasFilter ? '试试取消筛选条件' : '去挑选心仪的商品吧') : '',
        emptyAction: empty ? (this.data.hasFilter ? '清除筛选' : '去逛逛') : '',
      });
    } finally {
      this.setData({ loading: false });
    }
  },
  onEmptyAction() {
    if (this.data.hasFilter) { this.setData({ hasFilter: false }); this.loadList(); }
    else my.switchTab({ url: '/pages/home/index' });
  },
});
```
