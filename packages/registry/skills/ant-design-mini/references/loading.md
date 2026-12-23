---
skill: ant-design-mini
title: Loading
category: 反馈
names: [Loading]
summary: 行内或区块加载指示，整页首屏改用 Skeleton，且不要遮住返回入口
---

# `Loading`

> Ant Design Mini（ant-design-mini）· 分类：反馈
> 返回目录：[index.md](../index.md)

## 用途

表达"正在处理、请稍候"的旋转指示：列表加载更多、区块刷新、与文案组合表达进度。它是异步过程的视觉锚点，让用户知道系统没死而不是页面卡住。

## 何时使用 / 何时不用

**用**
- 列表底部"加载更多"的等待态。
- 区块内容刷新（切换 tab 后的短暂等待）。
- 与文案组合表达进度（"正在提交…"）。

**不用**
- 整页首屏加载：改用 `Skeleton`，骨架更能减少跳动。
- 按钮提交：直接用 `Button` 的 `loading`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `size` | 尺寸档位 | 行内用小号，区块用默认 |
| `color` | 指示色 | 深色背景需显式指定 |
| 默认插槽/文案 | 加载说明文字 | 文案说明在做什么 |
| `custom-class` | 业务类名 | 需 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-loading": "antd-mini/es/Loading/index"`，列表页与详情页分别声明。
2. 加载态与内容必须互斥（`a:if`），叠加渲染会让用户看到"内容上方还有一个转圈"。
3. 请求必须在 `finally` 关闭加载态，异常分支遗漏会导致转圈永不消失。
4. 分页"加载更多"只在底部显示，并配"没有更多了"结束态。
5. 禁止全屏 Loading 遮住导航栏：返回按钮被盖住时用户只能杀进程，属体验事故。
6. 超过 3 秒补充提示（"网络较慢"）或给取消/重试；并发请求用计数或 `Promise.all` 统一管理；两端动画帧率与深色对比度不同需确认。

## 反例

```xml
<!-- 错误：Loading 与列表同时渲染，内容上方多出一个转圈 -->
<ant-loading />
<ant-list items="{{list}}" />
```

## 示例

```xml
<!-- pages/list/index.axml -->
<ant-list items="{{list}}" />
<view class="footer">
  <ant-loading a:if="{{loadingMore}}" />
  <text a:elif="{{noMore}}" class="no-more">没有更多了</text>
</view>
```

```js
// pages/list/index.js：分页加载 + 结束态 + finally 复位
Page({
  data: { list: [], pageNo: 1, loadingMore: false, noMore: false },
  onReachBottom() { this.loadMore(); },
  async loadMore() {
    if (this.data.loadingMore || this.data.noMore) return;
    this.setData({ loadingMore: true });
    try {
      const res = await my.request({ url: `/api/list?pageNo=${this.data.pageNo}` });
      const page = res.data.list || [];
      // 追加而不是整体替换，同时判断是否还有下一页
      this.setData({ list: this.data.list.concat(page), pageNo: this.data.pageNo + 1, noMore: page.length < 10 });
    } catch (e) {
      my.showToast({ content: '加载失败，请重试', duration: 2000 });
    } finally {
      this.setData({ loadingMore: false });   // 异常也要复位
    }
  },
});
```
