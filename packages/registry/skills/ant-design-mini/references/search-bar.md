---
skill: ant-design-mini
title: SearchBar
category: 数据录入
names: [SearchBar]
summary: 搜索输入条，onSearch 才提交查询、onChange 只更新输入态并拦空关键词
---

# `SearchBar`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

页面顶部的搜索框：商品、订单、通讯录搜索。它把"输入"与"提交搜索"分开——输入过程只更新输入态，按键盘搜索键或点搜索按钮才真正查询，避免每敲一个字都请求。

## 何时使用 / 何时不用

**用**
- 需要用户输入关键词再查询的列表页。
- 需要"取消"返回上一页或退出搜索态。
- 搜索历史、热门词与输入框组合展示。

**不用**
- 即时筛选已加载的本地数据：用受控 `Input` + 前端过滤即可。
- 条件筛选（价格、排序）：改用 `Filter`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `value` | 输入关键词，受控 | 初值 `''` |
| `onChange` | 输入变化回调 | 只更新 `keyword`，不请求 |
| `onSearch` | 提交搜索回调，参数为关键词 | 只在这里发请求 |
| `onClear` | 点击清除回调 | 清除后重置列表与分页 |
| `onCancel` | 点击取消回调 | 属性名以安装版本为准 |
| `placeholder` | 占位文案 | 写成可搜索的内容示例 |

## 使用规范

1. `usingComponents` 写 `"ant-search-bar": "antd-mini/es/SearchBar/index"`，与结果列表同页声明。
2. 空关键词必须在 `onSearch` 里拦截：`trim()` 后为空直接返回或提示，避免拉全量数据。
3. `onChange` 只 `setData`；需要联想词时加约 300ms 防抖，并丢弃过期请求的响应。
4. 每次 `onSearch` 都要把分页重置为 1 并清空旧列表，否则会接着上次页码请求。
5. 关键词要 `trim()` 并 `encodeURIComponent` 后再拼接口，中文与特殊字符未编码会 400。
6. 清除按钮要同时清空列表、重置分页与高亮态；搜索页返回时 `onShow` 不要用旧关键词重复请求；两端"搜索"键需 `confirm-type` 配合，需真机验证回车是否触发。

## 反例

```js
// 错误：onChange 里直接请求，输入 8 个字发 8 次搜索
onChange(value) { this.setData({ keyword: value }); this.search(value); }
```

```js
// 错误：搜索时没重置分页，带着上一轮 pageNo 请求，列表可能为空
onSearch(value) { this.setData({ keyword: value }); this.loadList(); }
```

## 示例

```xml
<!-- pages/search/index.axml -->
<ant-search-bar value="{{keyword}}" placeholder="搜索商品名称"
  onChange="onKeywordChange" onSearch="onSearch" onClear="onClear" />
<ant-list items="{{list}}" />
<ant-empty a:if="{{!list.length && searched}}" title="没有找到相关商品" />
```

```js
// pages/search/index.js：输入与提交分离，提交时重置分页
Page({
  data: { keyword: '', list: [], pageNo: 1, searched: false },
  onKeywordChange(value) { this.setData({ keyword: value }); },
  onSearch(value) {
    const keyword = (value || '').trim();
    if (!keyword) return my.showToast({ content: '请输入搜索关键词', duration: 2000 });
    this.setData({ keyword, list: [], pageNo: 1, searched: true });
    this.loadList(keyword);
  },
  onClear() { this.setData({ keyword: '', list: [], pageNo: 1, searched: false }); },
  loadList(keyword) {
    my.request({ url: `/api/goods/search?keyword=${encodeURIComponent(keyword)}&pageNo=${this.data.pageNo}` });
  },
});
```
