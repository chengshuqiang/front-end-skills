---
skill: ant-design-mini
title: recycle-view
category: 性能与分包
names: [recycle-view]
summary: 长列表回收渲染方案，超过一百条分页加载或改用回收组件，禁止全量渲染
---

# `recycle-view`

> Ant Design Mini（ant-design-mini）· 分类：性能与分包
> 返回目录：[index.md](../index.md)

## 用途

面向长列表的渲染优化思路：通过回收列表组件只渲染可视区附近的行，或通过分页增量加载控制单次渲染节点数。目标是把"一次渲染上千节点"降到"渲染几十个节点"。

## 何时使用 / 何时不用

**用**
- 列表条数超过 100 条且需要连续滚动浏览。
- 每行结构复杂（图片 + 多行文本 + 标签），单行渲染成本高。
- 已做分页但仍出现滚动卡顿。

**不用**
- 列表少于 50 条：普通 `List` 更简单，回收组件反而增加复杂度。
- 需要一次性展示全部并截图：未渲染区域会是空白。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| 列表数据 | 传入完整数组 | 需要稳定唯一的 key |
| 行高 | 每行高度（或平均值） | 必须给出，用于滚动定位 |
| 滚动容器高度 | 可视区高度 | 必须固定，否则回收计算失效 |
| `onScrollToLower` | 触底回调 | 与分页加载配合 |

## 使用规范

1. 先做分页增量加载（每页 10~20 条），这已能解决大部分卡顿；回收组件是进一步优化手段。
2. 行高必须可预测：结构差异大的行要给统一最小高度，否则滚动位置错乱。
3. 滚动容器高度必须固定（如 `100vh` 减去头部），高度不确定时回收计算失效并出现空白。
4. 列表项必须有稳定唯一 `key`，用索引做 key 会在插入/删除后错位渲染。
5. 回收渲染下未进入可视区的节点不存在，不要用 `createSelectorQuery` 测量所有行。
6. 触底加载做并发保护与结束态；回收组件对长按拖拽、`SwipeAction` 的支持需实测；两端回收列表实现与属性差异大，不能直接复用配置。

## 反例

```js
// 错误：一次把 1000 条全部塞进列表，首屏渲染几十秒并可能白屏
this.setData({ list: res.data.allList });
```

## 示例

```xml
<!-- pages/feed/index.axml：固定高度滚动容器 + 分页加载 -->
<scroll-view scroll-y class="feed-scroll" lower-threshold="{{200}}" onScrollToLower="onReachBottom">
  <view a:for="{{list}}" a:key="id" class="feed-item">
    <image class="cover" src="{{item.cover}}" mode="aspectFill" lazy-load="{{true}}" />
    <text class="title">{{item.title}}</text>
  </view>
  <view class="footer">
    <text a:if="{{loadingMore}}">加载中…</text>
    <text a:elif="{{noMore}}">没有更多了</text>
  </view>
</scroll-view>
```

```js
// pages/feed/index.js：分页 + 并发保护 + 结束态
Page({
  data: { list: [], pageNo: 1, loadingMore: false, noMore: false },
  onReachBottom() { this.loadMore(); },
  async loadMore() {
    if (this.data.loadingMore || this.data.noMore) return;
    this.setData({ loadingMore: true });
    try {
      const res = await my.request({ url: `/api/feed?pageNo=${this.data.pageNo}&pageSize=15` });
      const page = res.data.list || [];
      // 追加而非整体替换，避免已渲染节点重排
      this.setData({ list: this.data.list.concat(page), pageNo: this.data.pageNo + 1, noMore: page.length < 15 });
    } finally {
      this.setData({ loadingMore: false });
    }
  },
});
```
