---
skill: ant-design-mini
title: Rate
category: 数据录入
names: [Rate]
summary: 星级评分组件，value 配 onChange 记录打分，只用于评分语义不做普通选项
---

# `Rate`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

用星级表达满意度的评分控件：商品评价、服务打分、体验反馈。星级是用户熟悉的评分心智，比"1~5 分"数字更直观，也能同时展示对应文字（"非常满意"）。

## 何时使用 / 何时不用

**用**
- 评价页对商品/服务/物流分别打分。
- 需要展示既有评分（只读）与用户新评分（可交互）。
- 评分与文字标签联动时。

**不用**
- 普通选项选择（套餐 A/B/C）：改用 `Selector`，星级会被误解为打分。
- 需要精确到 0.1 分的评分体系：改用数字展示 + `Slider`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `value` | 当前星级 | 数字，`0` 表示未评分 |
| `count` | 星星总数 | 默认 5，属性名以安装版本为准 |
| `onChange` | 打分回调，参数为星级 | 只 `setData`，提交另外触发 |
| `readonly` / `disabled` | 只读展示 | 支持度不同，以安装版本为准 |
| `custom-class` | 业务类名 | 需 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-rate": "antd-mini/es/Rate/index"`，多维度打分的评价页复用同一份声明。
2. `value` 初值用 `0` 表示未评分，不要用 `undefined`，否则首帧星星全灰且点击无反馈。
3. 业务若是 10 分制必须显式声明星数，避免与后端评分口径不一致。
4. 打分后不要立即提交：评价还有其他维度与文本，统一由"提交评价"按钮校验后提交。
5. 未评分（`value === 0`）时提交要拦截并提示，不要默认按 5 星处理。
6. 只读展示历史评分时不绑 `onChange`；星级旁要展示对应文字；两端星星间距与热区不同，5 星在窄屏需确认可准确点中第 5 颗。

## 反例

```js
// 错误：一打分就提交，用户还没写评价内容就已被记录
onRateChange(value) { this.setData({ rate: value }); my.request({ url: '/api/comment', method: 'POST', data: { rate: value } }); }
```

```xml
<!-- 错误：value 初值为 undefined，星星全灰且点击无选中反馈 -->
<ant-rate value="{{rate}}" onChange="onRateChange" />
```

## 示例

```xml
<!-- pages/comment/index.axml -->
<view class="rate-row">
  <text>商品评分</text>
  <ant-rate value="{{rate}}" count="{{5}}" onChange="onRateChange" />
  <text class="tip">{{rateText}}</text>
</view>
<ant-button type="primary" loading="{{submitting}}" onTap="onSubmit">提交评价</ant-button>
```

```js
// pages/comment/index.js：打分只存状态，统一提交
Page({
  data: { rate: 0, rateText: '请评分', submitting: false },
  onRateChange(value) {
    const texts = ['请评分', '很不满意', '不满意', '一般', '满意', '非常满意'];
    this.setData({ rate: value, rateText: texts[value] || '请评分' });
  },
  onSubmit() {
    if (!this.data.rate) return my.showToast({ content: '请先评分', duration: 2000 });
    this.setData({ submitting: true });
    my.request({ url: '/api/comment', method: 'POST', data: { rate: this.data.rate } })
      .then(() => my.showToast({ content: '提交成功', duration: 2000 }))
      .finally(() => this.setData({ submitting: false }));
  },
});
```
