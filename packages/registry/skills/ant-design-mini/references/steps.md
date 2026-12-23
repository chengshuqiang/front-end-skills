---
skill: ant-design-mini
title: Steps
category: 布局
names: [Steps]
summary: 流程进度条，步骤数据声明式传入，移动端步骤不宜超过五步
---

# `Steps`

> Ant Design Mini（ant-design-mini）· 分类：布局
> 返回目录：[index.md](../index.md)

## 用途

展示线性流程的当前进度：下单 → 支付 → 发货 → 收货，或实名认证的提交阶段。步骤数据一次性声明，`current` 指向当前步，让用户对剩余步骤有预期。

## 何时使用 / 何时不用

**用**
- 3~5 步的线性流程需要展示进度。
- 订单详情展示物流/履约阶段。
- 多步表单（填写、审核、完成）的分步引导。

**不用**
- 超过 5 步的长流程：改用纵向步骤或"第 2 步 / 共 8 步"文案。
- 只表示加载进度：改用 `ProgressBar`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `steps` | 步骤数组，含标题与描述 | 字段名以安装版本为准 |
| `current` | 当前步索引 | 从 0 开始，注意与后端 1 起的差异 |
| `direction` | `horizontal` / `vertical` | 超过 5 步改纵向 |
| `onChange` | 步骤点击回调 | 仅可跳转流程才绑定 |

## 使用规范

1. `usingComponents` 写 `"ant-steps": "antd-mini/es/Steps/index"`，与所在页面同包声明。
2. 步骤数控制在 5 个以内，横排在 375pt 屏幕上超过 5 步会挤压换行、文字错位。
3. 后端步骤号常从 1 开始而 `current` 多为 0 起，接入时必须减一，否则整条进度偏后一步。
4. `steps` 在 `onLoad` 里算好一次，进度变化只改 `current`，不要重建数组造成整块重排。
5. 当前步必须有明确描述（"等待商家发货"），已完成步骤可省略描述。
6. 不要给 `Steps` 绑 `onChange` 做自由跳转，造成数据不一致；两端连接线与文字宽度分配不同，标题超 4 字需缩短或改纵向。

## 反例

```js
// 错误：后端 stepNo 从 1 开始，直接赋给 current，进度多走一步
this.setData({ current: res.data.stepNo });
```

```xml
<!-- 错误：7 个横向步骤，超出屏宽后文字换行、连接线断裂 -->
<ant-steps steps="{{sevenSteps}}" current="{{current}}" direction="horizontal" />
```

## 示例

```xml
<!-- pages/order-detail/index.axml -->
<ant-steps steps="{{steps}}" current="{{current}}"
  direction="{{steps.length > 5 ? 'vertical' : 'horizontal'}}" />
```

```js
// pages/order-detail/index.js
Page({
  data: {
    steps: [
      { title: '已下单', description: '' },
      { title: '已支付', description: '' },
      { title: '已发货', description: '顺丰 SF123456' },
      { title: '已收货', description: '' },
    ],
    current: 0,
  },
  async onLoad() {
    const res = await my.request({ url: '/api/order/detail?id=1' });
    // 后端 1 起、组件 0 起，显式减一
    this.setData({ current: Math.max(0, res.data.step - 1) });
  },
});
```
