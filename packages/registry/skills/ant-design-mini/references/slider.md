---
skill: ant-design-mini
title: Slider
category: 数据录入
names: [Slider]
summary: 连续数值滑块，显式设置最小最大值与步长，需精确输入时同时提供输入框
---

# `Slider`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

在有界区间内快速选值：价格区间、额度调整、音量。滑动过程给大致位置感，配合两端标签展示区间端点，帮助用户建立数值直觉。

## 何时使用 / 何时不用

**用**
- 取值范围大、无法枚举（0~50000 元额度）。
- 用户对"大致位置"满意、不需要精确到个位。
- 需要同时展示区间端点数值。

**不用**
- 需要精确数值：改用 `Input`，或滑块 + 输入框联动。
- 单纯的数量增减：改用 `Stepper`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `value` | 当前值，受控 | 数字类型，初值在 `min`~`max` 内 |
| `min` / `max` | 区间端点 | 必须显式设置 |
| `step` | 步长 | 金额建议 100，比例建议 5 |
| `onChange` | 拖动中持续回调 | 只更新展示值，不发请求 |
| `onChangeEnd` | 拖动结束回调 | 属性名以安装版本为准，最终值用它提交 |

## 使用规范

1. `usingComponents` 写 `"ant-slider": "antd-mini/es/Slider/index"`，与页面同包声明。
2. `min`/`max`/`step` 同时声明并保证 `(max - min) % step === 0`，否则终点值无法精确命中。
3. 拖动过程用 `onChange` 更新界面数值，最终提交用拖动结束回调，避免一路发请求。
4. 滑块两端要标注端点数值，否则用户不知道 0 与 100 代表什么。
5. 需要精确输入时加 `Input` 双向联动，输入值夹紧到区间内。
6. 金额类值前端可篡改，服务端必须重新按规则计算；滑动区高度给足（≥ 64rpx），深色背景下需明确滑轨色并双端确认。

## 反例

```js
// 错误：拖动过程持续发请求，一次拖动触发几十次接口调用
onChange(value) { this.setData({ amount: value }); this.submit(value); }
```

```xml
<!-- 错误：没设 min/max/step，默认区间与业务不符且取不到整百 -->
<ant-slider value="{{amount}}" onChange="onChange" onChangeEnd="onChangeEnd" />
```

## 示例

```xml
<!-- pages/limit/index.axml -->
<view class="range-row">
  <text>¥{{min}}</text><text class="current">当前额度：¥{{amount}}</text><text>¥{{max}}</text>
</view>
<ant-slider value="{{amount}}" min="{{min}}" max="{{max}}" step="{{step}}"
  onChange="onSlide" onChangeEnd="onSlideEnd" />
```

```js
// pages/limit/index.js：拖动只改展示，结束才提交
Page({
  data: { min: 1000, max: 50000, step: 100, amount: 10000 },
  onSlide(value) { this.setData({ amount: value }); },
  onSlideEnd(value) {
    const amount = Math.min(Math.max(value, this.data.min), this.data.max);
    this.setData({ amount });
    my.request({ url: '/api/limit', method: 'POST', data: { amount } });
  },
});
```
