---
skill: ant-design-mini
title: Filter
category: 布局
names: [Filter]
summary: 列表页多条件筛选条，条件项声明式配置，超过三组改为 Popup 面板
---

# `Filter`

> Ant Design Mini（ant-design-mini）· 分类：布局
> 返回目录：[index.md](../index.md)

## 用途

列表页顶部筛选条：排序、价格区间、距离等条件以横向标签呈现，点开下拉选择并回写选中态。它把"当前筛了什么"外显，避免用户不明白列表为何是这个顺序。

## 何时使用 / 何时不用

**用**
- 商品/门店/房源列表按排序、价格、区域筛选。
- 筛选条件 ≤ 3 组且每组选项 ≤ 8 个。
- 需要向用户明示当前生效条件。

**不用**
- 条件超过 3 组或选项很多：改用 `Popup` 做整屏筛选面板。
- 用于切换内容分类（全部/待付款）：改用 `Tabs`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `items` | 筛选项数组，含标题与选项 | 字段结构随版本不同，以安装版本为准 |
| `onChange` | 条件变化回调 | 回调里重置分页为 1 |
| `visible` | 展开面板是否显示 | 受控，关闭时置 false |
| `onOpen` / `onClose` | 面板展开与关闭回调 | 关闭时回滚未确认的临时选择 |

## 使用规范

1. `usingComponents` 写 `"ant-filter": "antd-mini/es/Filter/index"`，与列表页同包声明。
2. 条件变化后必须重置分页（`pageNo = 1`）并清空旧列表，否则会带着旧页码请求出现空列表。
3. 选项文案要带口径（"价格从低到高""3km 内"），纯"选项一/选项二"用户无法判断。
4. 面板里的临时选择与已生效值分开存：关闭不确认时回滚，不要直接改生效值。
5. 筛选条与 `Tabs` 不要上下叠放做两级筛选，移动端路径过长，二选一即可。
6. 横排超过 4 个条件在窄屏会挤压换行；两端下拉面板定位基准不同，需真机确认不被遮挡。

## 反例

```js
// 错误：筛选变化后没重置分页，带着 pageNo=5 请求导致列表空白
onFilterChange(value) { this.setData({ filter: value }); this.loadList(); }
```

```xml
<!-- 错误：用 Filter 做内容分类切换，语义与交互都不对 -->
<ant-filter items="{{tabItems}}" onChange="onTabChange" />
```

## 示例

```xml
<!-- pages/goods/index.axml -->
<ant-filter items="{{filterItems}}" onChange="onFilterChange" onClose="onFilterClose" />
<ant-list items="{{list}}" />
```

```js
// pages/goods/index.js：条件变化重置分页，只更新变化字段
Page({
  data: {
    filterItems: [
      { title: '排序', options: [{ label: '综合', value: 'default' }, { label: '价格从低到高', value: 'price_asc' }] },
      { title: '距离', options: [{ label: '1km 内', value: 1 }, { label: '3km 内', value: 3 }] },
    ],
    filter: {}, list: [], pageNo: 1,
  },
  onFilterChange(value) { this.setData({ filter: value, pageNo: 1, list: [] }); this.loadList(); },
  onFilterClose() { /* 关闭时丢弃未确认的临时选择 */ },
  loadList() { /* 请求并追加到 list */ },
});
```
