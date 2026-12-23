---
skill: ant-design-mini
title: DatePicker
category: 数据录入
names: [DatePicker]
summary: 日期时间选择器，visible 受控且确认后回填，精度按业务需要选到日或时分
---

# `DatePicker`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

从底部弹层选择日期或时间，并按精度控制到年月日或时分。自带合法日期范围，避免用户用输入框拼出不存在或不合理的日期。

## 何时使用 / 何时不用

**用**
- 预约时间、出生日期、账单周期等日期/时间录入。
- 只需要年月或只需要时分的场景。
- 需要限制可选范围（不能选过去、只能选未来 7 天）。

**不用**
- 选择"周""季度"这类业务周期：改用 `Picker` 传枚举值。
- 选择时间段：用两个 `DatePicker` 互相限制范围。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `value` | 当前值，通常 `YYYY-MM-DD` | 格式与精度配套 |
| `visible` | 弹层显示，受控 | 需配 `onClose` 处理取消 |
| `precision` | `year` / `month` / `day` / `hour` / `minute` | 取值以安装版本为准 |
| `min` / `max` | 可选范围 | 用同一格式字符串，勿混用 Date 对象 |
| `onOk` | 确认回调，参数为选中值 | 只在这里回填并触发校验 |

## 使用规范

1. `usingComponents` 写 `"ant-date-picker": "antd-mini/es/DatePicker/index"`，与 `Picker` 的自定义标签名区分开。
2. `value`、`min`、`max` 格式必须一致且与 `precision` 匹配，混用（`2026-1-5` 与 `2026-01-05`）会让范围限制静默失效。
3. 只在 `onOk` 回填字段，滚动过程不回填，否则用户会误以为已确认。
4. `min`/`max` 在打开弹层时算一次，不要每次滚动重算。
5. `visible` 的三个关闭入口（取消、蒙层、确定）都要处理，否则弹层关不掉、页面无法操作。
6. 提交给后端前统一转成 `YYYY-MM-DD HH:mm:ss`；两端对 `hour`/`minute` 精度支持不同，需按安装版本在双端实测。

## 反例

```xml
<!-- 错误：value 与 min 格式不一致，范围限制失效，能选到昨天 -->
<ant-date-picker value="{{date}}" min="2026-1-1" precision="day" visible="{{visible}}" />
```

```js
// 错误：onChange 里回填并提交，用户滚动经过多个日期时重复触发
onChange(date) { this.setData({ date }); this.submit(); }
```

## 示例

```xml
<!-- pages/appointment/index.axml -->
<ant-list-item title="预约日期" extra="{{date || '请选择'}}" arrow onTap="onOpenDate" />
<ant-date-picker visible="{{dateVisible}}" value="{{date}}" min="{{minDate}}" max="{{maxDate}}"
  precision="day" onOk="onDateOk" onClose="onDateClose" />
```

```js
// pages/appointment/index.js
Page({
  data: { date: '', dateVisible: false, minDate: '', maxDate: '' },
  onLoad() {
    const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const today = new Date();
    // 统一格式，避免与服务端返回格式不一致导致范围失效
    this.setData({ minDate: fmt(today), maxDate: fmt(new Date(today.getTime() + 7 * 86400000)) });
  },
  onOpenDate() { this.setData({ dateVisible: true }); },
  onDateOk(date) { this.setData({ date, dateVisible: false }); },
  onDateClose() { this.setData({ dateVisible: false }); },
});
```
