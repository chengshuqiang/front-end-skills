---
skill: ant-design-mini
title: Picker
category: 数据录入
names: [Picker]
summary: 单列或多列滚动选择器，visible 受控且只在 onOk 回填，取消不回填
---

# `Picker`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

从预置数据里滚动选择一项或级联多项：城市、规格、时间段。以底部弹层出现，`visible` 受控，点击确定才把结果回填到业务字段，取消不改变已选值。

## 何时使用 / 何时不用

**用**
- 选项数量多（> 8 条）、不适合一次性铺开。
- 需要多列联动（省/市/区）或有层级关系的数据。
- 需要在弹层里完成选择并明确"确定/取消"。

**不用**
- 选项 2~5 个且需要视觉对比：改用 `Selector` 或 `Radio`。
- 日期与时间：改用 `DatePicker`，自带精度与范围限制。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `columns` | 列数据，二维数组表示多列 | 数据为空时不要打开 |
| `value` | 当前选中值数组 | 与 `columns` 索引对应 |
| `visible` | 弹层显示，受控 | 必须给 `onClose` 才能关 |
| `onOk` | 确认回调，参数为选中值 | 只在这里回填业务字段 |
| `onChange` | 滚动变化回调 | 仅用于联动列，不要回填 |
| `title` / `okText` | 标题与确定按钮文案 | 属性名以安装版本为准 |

## 使用规范

1. `usingComponents` 写 `"ant-picker": "antd-mini/es/Picker/index"`，不要和 `DatePicker` 共用同一个自定义标签名。
2. 打开前校验 `columns` 非空：空数据打开会得到空白弹层，确定后把原值覆盖成空数组。
3. 回填只发生在 `onOk`；在 `onChange` 里改业务字段会导致"滑动即生效、取消也变了"。
4. `visible` 关闭路径要覆盖取消、蒙层、确定三处，任一缺失都会出现关不掉的弹层。
5. 多列联动在 `onChange` 里重算后续列并重置其选中索引，否则索引越界显示空白。
6. 选中值用原始业务值（城市编码）而非展示文案；`columns` 结构（数组 vs `label/value` 对象）两端支持不同，需核对版本。

## 反例

```js
// 错误：onChange 里直接回填，用户滑动后点取消，值已被改掉
onChange(e) { this.setData({ city: e.detail.value }); }
```

```xml
<!-- 错误：数据没拉到就允许点开，弹层空白且确定后把原值覆盖为空数组 -->
<ant-picker visible="{{visible}}" columns="{{columns}}" onOk="onOk" />
```

## 示例

```xml
<!-- pages/address/index.axml -->
<ant-list-item title="所在城市" extra="{{cityText}}" arrow onTap="onOpenPicker" />
<ant-picker visible="{{pickerVisible}}" columns="{{cityColumns}}" value="{{cityValue}}"
  onOk="onCityOk" onClose="onPickerClose" />
```

```js
// pages/address/index.js：只在 onOk 回填
Page({
  data: { pickerVisible: false, cityColumns: [], cityValue: [], cityText: '' },
  async onOpenPicker() {
    if (!this.data.cityColumns.length) await this.loadCities();
    if (!this.data.cityColumns.length) return;      // 空数据不打开
    this.setData({ pickerVisible: true });
  },
  onCityOk(value) {
    this.setData({ pickerVisible: false, cityValue: value, cityText: value.join(' / ') });
  },
  onPickerClose() { this.setData({ pickerVisible: false }); },
  async loadCities() {
    const res = await my.request({ url: '/api/region/cities' });
    this.setData({ cityColumns: [res.data.list] });
  },
});
```
