---
skill: ant-design-mini
title: Stepper
category: 数据录入
names: [Stepper]
summary: 数量步进器，必须显式设置上下限与步长，不要用两个按钮手写增减
---

# `Stepper`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

购物车数量、购买份数、人数选择这类小范围整数增减。组件已处理边界禁用、长按连加与直接输入，比手写两个按钮更稳。

## 何时使用 / 何时不用

**用**
- 数量范围明确（1~99）且以整数增减为主。
- 用户既能点加减、也能直接输入数量。
- 库存/限额需要体现在按钮禁用态上。

**不用**
- 金额、评分、大范围连续值：改用 `Slider` 或 `Input`。
- 只有两个互斥数值（1 份 / 2 份套餐）：改用 `Selector`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `value` | 当前数量，受控 | 必须是数字类型 |
| `min` | 最小值 | 必须显式设置，否则可减到 0 |
| `max` | 最大值 | 取库存与限购的较小值 |
| `step` | 步长 | 默认 1，套餐场景可能是 2/5 |
| `onChange` | 变化回调，参数为新数值 | 回调里做边界兜底与防抖提交 |
| `disabled` | 禁用 | 售罄时整组禁用 |

## 使用规范

1. `usingComponents` 写 `"ant-stepper": "antd-mini/es/Stepper/index"`，列表内使用时随页面分包引入。
2. `min` 与 `max` 必须显式声明，缺省时用户能把数量减到 0 甚至负数，导致下单参数非法。
3. `max` 取"库存"与"限购"的较小值，超限时提示原因而不是静默停在边界。
4. `onChange` 里对值做 `Math.max/min` 兜底，用户直接输入可能绕过按钮边界。
5. 列表内修改数量用局部路径更新：`this.setData({ [`list[${i}].count`]: value })`，禁止整表回写。
6. 不要每次变化都请求，购物车场景防抖约 500ms 合并提交；数量变化要同步刷新小计；两端输入键盘类型不同，直接输入可能出现小数需取整。

## 反例

```js
// 错误：没设 min/max 且整表回写，用户能把数量减到 0，列表整体重排
this.setData({ list: this.data.list.map((it) => ({ ...it, count: value })) });
```

```xml
<!-- 错误：缺 min/max，步进器可以一直加到超出库存 -->
<ant-stepper value="{{count}}" onChange="onCountChange" />
```

## 示例

```xml
<!-- pages/cart/index.axml -->
<view a:for="{{list}}" a:key="id" class="row">
  <text class="name">{{item.name}}</text>
  <ant-stepper value="{{item.count}}" min="{{1}}" max="{{item.stock}}"
    data-index="{{index}}" onChange="onCountChange" />
</view>
```

```js
// pages/cart/index.js：局部更新 + 取整兜底 + 防抖提交
Page({
  data: { list: [], timer: null },
  onCountChange(value, e) {
    const index = e.currentTarget.dataset.index;
    const item = this.data.list[index];
    const count = Math.min(Math.max(Math.round(value), 1), item.stock);
    this.setData({ [`list[${index}].count`]: count, [`list[${index}].subtotal`]: count * item.price });
    clearTimeout(this.data.timer);
    this.data.timer = setTimeout(() => this.syncCart(), 500);
  },
  syncCart() { my.request({ url: '/api/cart/update', method: 'POST', data: { list: this.data.list } }); },
});
```
