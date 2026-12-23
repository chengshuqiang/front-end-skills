---
skill: ant-design-mini
title: Radio
category: 数据录入
names: [Radio, RadioGroup]
summary: 互斥单选框与单选组，由 RadioGroup 的 value 统一受控，不与 Selector 混用
---

# `Radio` / `RadioGroup`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

在互斥的多项中选中一项：性别、发票类型、配送方式。`RadioGroup` 用单个 `value` 托管整组选中态，`Radio` 只声明自己的值，避免每组各写一份"谁选中"的布尔逻辑。

## 何时使用 / 何时不用

**用**
- 2~6 个互斥选项，纵向排列逐项阅读。
- 选项需要附带说明文字（"顺丰快递 · 次日达"）。
- 表单里的枚举字段（类型、渠道、状态）。

**不用**
- 2~3 个选项且需要强视觉对比、横向排列：改用 `Selector`。
- 列表式单选（地址、支付卡片）：改用 `CheckList`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `RadioGroup.value` | 当前选中值 | 受控，初值给默认选项值 |
| `RadioGroup.onChange` | 变化回调，参数为选中值 | 回调里只 `setData` |
| `RadioGroup.disabled` | 整组禁用 | 单项禁用需版本支持 |
| `Radio.value` | 子项值 | 类型要和 `value` 一致（`1` ≠ `'1'`） |
| `Radio.checked` | 单独使用时的选中态 | 组内不要用 |
| `custom-class` | 业务类名 | 需 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 需同时声明 `"ant-radio": "antd-mini/es/Radio/index"` 与 `"ant-radio-group": "antd-mini/es/Radio/index"`（同目录导出，具体以安装版本为准）。
2. 组内不要给子项写 `checked`：与 `RadioGroup.value` 冲突时会出现两项同时选中。
3. `value` 与 `Radio.value` 类型必须一致，数字与字符串混用是最常见的"回显不选中"原因。
4. 默认选中项写进初始 `data`，不要等 `onLoad` 异步设置，否则首帧会闪未选中态。
5. 切换后如需要请求，在 `onChange` 里只更新值，请求放到"确定"或防抖之后。
6. 表单内由 `Form.Item name` 托管时不要再手写 `value`；选项文案较长时把文案与圆点放进同一可点容器；两端圆点热区不同，选项少于 3 个时回归误触。

## 反例

```xml
<!-- 错误：子项都写了 checked，与组 value 冲突，出现两项同时选中 -->
<ant-radio-group value="{{type}}" onChange="onTypeChange">
  <ant-radio a:for="{{types}}" value="{{item.value}}" checked="{{type === item.value}}" />
</ant-radio-group>
```

```js
// 错误：接口返回字符串，选项值是数字，回显时一个都不选中
this.setData({ types: [{ label: '个人', value: 1 }], type: '1' });
```

## 示例

```xml
<!-- pages/invoice/index.axml -->
<ant-radio-group value="{{invoiceType}}" onChange="onTypeChange">
  <ant-radio a:for="{{typeOptions}}" a:key="value" value="{{item.value}}">{{item.label}}</ant-radio>
</ant-radio-group>
<ant-button type="primary" onTap="onSubmit">下一步</ant-button>
```

```js
// pages/invoice/index.js
Page({
  data: {
    typeOptions: [
      { label: '个人', value: 'personal' },
      { label: '企业', value: 'company' },
    ],
    invoiceType: 'personal',   // 初始即给默认选中项，避免首帧闪烁
  },
  onTypeChange(value) { this.setData({ invoiceType: value }); },
  onSubmit() { my.navigateTo({ url: `/pages/invoice-form/index?type=${this.data.invoiceType}` }); },
});
```
