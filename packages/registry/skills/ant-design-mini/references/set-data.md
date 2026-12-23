---
skill: ant-design-mini
title: setData
category: 性能与分包
names: [setData]
summary: 只更新变化字段的局部路径写法，长列表禁止整表回写，避免整页重排掉帧
---

# `setData`

> Ant Design Mini（ant-design-mini）· 分类：性能与分包
> 返回目录：[index.md](../index.md)

## 用途

小程序里唯一能驱动视图更新的 API，也几乎是所有性能问题的源头：一次 `setData` 会把数据从逻辑层传到视图层并触发重渲染。规范做法是只更新变化的字段，长列表用路径写法精准更新单行。

## 何时使用 / 何时不用

**用**
- 任何需要更新视图的场景（这是唯一途径）。
- 长列表更新单行状态：`this.setData({ 'list[3].status': 'paid' })`。
- 表单输入回写：只更新当前字段。

**不用**
- 只想改逻辑层数据、不需要渲染：直接改 `this.data.xxx`。
- 想用它做本地缓存：改用 `setStorageSync`，`data` 只放渲染需要的字段。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `this.setData({ key: value })` | 更新字段并渲染 | 只传变化的字段 |
| 路径写法 | `'list[3].status'`、`'user.name'` | 精准更新，避免整表传输 |
| 回调参数 | `setData` 的第二个参数 | 渲染完成后执行，减少猜测等待 |

## 使用规范

1. 长列表更新单行必须用路径写法，禁止 `map` 整表回写：上千条数据的整表传输会明显卡顿。
2. `data` 只放渲染需要的字段，接口返回的大对象（长文本、嵌套列表）先裁剪再放入。
3. 高频更新要合并：滚动、输入、进度回调里按时间窗（如 200ms）合并一次 `setData`。
4. 新增列表项用 `list.concat(page)` 生成新数组，避免对同一引用 `push` 后不触发更新。
5. 需要渲染后再测量/滚动时用 `setData` 回调，而不是 `setTimeout` 猜时间。
6. 页面 `onUnload` 后不要再 `setData`；单次数据量控制在合理范围（经验值 < 256KB），超过时拆多次或分页；两端差量更新实现不同，优化结论必须双端实测。

## 反例

```js
// 错误：单行状态变化却整表回写，1000 条列表整体重排
this.setData({ list: this.data.list.map((it) => (it.id === id ? { ...it, status: 'paid' } : it)) });
```

```js
// 错误：把带长文本的接口响应整体塞进 data，传输量与内存占用翻倍
this.setData({ detail: res.data });
```

## 示例

```xml
<!-- pages/order/index.axml -->
<view a:for="{{list}}" a:key="id" class="row">
  <text class="title">{{item.title}}</text>
  <text class="status">{{item.statusText}}</text>
</view>
```

```js
// pages/order/index.js：路径更新 + 合并高频更新 + 卸载保护
Page({
  data: { list: [], unloaded: false },
  onPaySuccess(index) {
    if (this.data.unloaded) return;
    // 只更新这一行的两个字段
    this.setData({
      [`list[${index}].status`]: 'paid',
      [`list[${index}].statusText`]: '已支付',
    });
  },
  onScroll(e) {
    // 滚动位置高频变化，做时间窗合并
    const now = Date.now();
    if (now - (this.lastScrollTick || 0) < 200) return;
    this.lastScrollTick = now;
    this.setData({ scrollTop: e.detail.scrollTop });
  },
  onUnload() { this.data.unloaded = true; },
});
```
