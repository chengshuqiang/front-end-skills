---
skill: ant-design-mini
title: Calendar
category: 数据录入
names: [Calendar]
summary: 整月日历组件，用于签到与排期选择，value 受控且选中态必须清晰可辨
---

# `Calendar`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

以整月网格展示日期并支持切换月份、选择某一天：签到日历、排班表、可预约日期。相比 `DatePicker` 的滚动选择，日历能直观呈现"哪些日期可选、哪些已有数据"。

## 何时使用 / 何时不用

**用**
- 需要一次看到整月分布（签到打卡、排班）。
- 部分日期不可选（已约满、非工作日），需要视觉区分。
- 需要在日期格子上标注状态（已打卡、有活动）。

**不用**
- 只选一个日期：改用 `DatePicker`，交互更轻。
- 选择年月（账单周期）：改用 `DatePicker` 的月份精度。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `value` | 当前选中日期，如 `YYYY-MM-DD` | 格式必须与后端一致 |
| `onChange` | 月份切换或日期变化回调 | 事件语义随版本不同，需核对 |
| `onSelect` | 选择某一天的回调 | 版本支持度不同，不支持时用 `onChange` 兜底 |
| 日期自定义 | 插槽或样式类定制单格 | 以安装版本为准 |

## 使用规范

1. `usingComponents` 写 `"ant-calendar": "antd-mini/es/Calendar/index"`，日历页建议单独分包，避免增大主包。
2. `value` 统一 `YYYY-MM-DD` 且两位补零，`2026-1-5` 会导致选中态匹配失败。
3. 日历自身可滚动时不要再嵌进外层 `scroll-view`，两层滚动抢手势会导致滑动卡死。
4. 选中态必须有明确反馈（描边、填充、底部标记至少一种），只改文字颜色在低亮度屏上看不出。
5. 切换月份会触发加载，需要请求缓存与合并，同一月份来回切换不重复请求。
6. 不可选日期要在数据层标记并给出原因（"已约满"）；日期用字符串传输，不要用 `new Date()` 解析后再转，时区会差一天。

## 反例

```js
// 错误：把 Date 对象直接赋给 value，选中态匹配不到任何一天
this.setData({ value: new Date() });
```

```xml
<!-- 错误：日历放进外层 scroll-view，两层滚动互相打断，滑动时日历乱跳 -->
<scroll-view scroll-y><ant-calendar value="{{value}}" onChange="onChange" /></scroll-view>
```

## 示例

```xml
<!-- pages/checkin/index.axml -->
<ant-calendar value="{{selected}}" onChange="onCalendarChange" />
<view class="tip">{{selected ? '已选择：' + selected : '请选择日期'}}</view>
```

```js
// pages/checkin/index.js：日期按字符串处理，切月请求做缓存
Page({
  data: { selected: '', monthCache: {} },
  onLoad() {
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    this.setData({ selected: today });
    this.loadMonth(today.slice(0, 7));
  },
  onCalendarChange(value) {
    // 不同版本可能返回日期或月份
    if (/^\d{4}-\d{2}$/.test(value)) { this.loadMonth(value); return; }
    this.setData({ selected: value });
  },
  loadMonth(month) {
    if (this.data.monthCache[month]) return;
    my.request({ url: `/api/checkin/month?month=${month}` })
      .then((res) => this.setData({ [`monthCache.${month}`]: res.data.list }));
  },
});
```
