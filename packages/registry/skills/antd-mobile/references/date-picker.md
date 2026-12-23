---
skill: antd-mobile
title: DatePicker
category: 数据录入
names: [DatePicker]
summary: 日期时间选择弹层，precision 控制精度，onConfirm 回填表单
---

# `DatePicker`

> 返回目录：[index.md](../index.md)

## 用途
从底部弹出日期（或日期时间）选择器，用于生日、预约时间、有效期等字段。它自带滚轮选择、范围限制与精度控制，避免用户手输日期格式出错。`precision` 决定可选到年、月、日还是时分，是表单里最常见的选择控件之一。

## 何时使用 / 何时不用
- 用：生日、注册日期、证件有效期等固定格式日期字段。
- 用：预约时间需要精确到小时 / 分钟（`precision="minute"`）。
- 用：需要限制可选范围（今天之后、一年内），用 `min` / `max`。
- 不用：只需要选择月份（如账单月份），改用 `Picker` 包月份数据更轻。
- 不用：日历式标记与多日期选择，改用 `Calendar`。
- 不用：需要「起始日期 → 结束日期」两次联动的区间，用两个 `CalendarPicker` 或 `Calendar` 的 `range`。
- 不用：用 `Input` + 正则自造日期输入，移动端手输日期错误率高。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `visible` | 是否显示 | 受控，与字段点击联动 |
| `value` / `defaultValue` | 当前值（`Date`） | 受控配 `onConfirm` |
| `precision` | `year` / `month` / `day` / `hour` / `minute` | 默认到 `day`；预约场景用 `minute` |
| `min` / `max` | 可选范围（`Date`） | 限制未来 / 过去日期，比校验提示更友好 |
| `onConfirm` | 确认回调，参数为 `Date` | 在这里格式化后写入表单 |
| `onClose` | 关闭回调 | 必须绑定，否则遮罩关不掉 |
| `title` / `confirmText` | 弹层标题与确认按钮文案 | 文案写清字段含义 |
| `renderLabel` | 自定义选项展示 | 可给「今天 / 明天」加标注 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则滚轮吸附与遮罩动画失效，弹层会直接闪现。
2. `onConfirm` 拿到的是 `Date` 对象，必须格式化（`dayjs(d).format('YYYY-MM-DD')`）后再提交，直接传 `Date` 会被序列化成带时区的字符串。
3. `min` / `max` 要用本地时间构造（`new Date(1900, 0, 1)`），用 `'1900-01-01'` 字符串解析在部分环境会差一天。
4. 表单里用「只读 `Input` / `List.Item` + 弹层」的组合，不要给输入框加 `type="date"`，安卓与 iOS 原生控件样式不可控。
5. 默认值要合理：生日默认 1990-01-01 附近，预约默认明天上午，减少用户滚动距离。
6. 时分精度场景（预约）要同时限制可预约时段（如 9:00-18:00），只限制日期会让用户选到闭店时间。
8. `DatePicker` 渲染在 `body`，主题取根节点 `ConfigProvider`，局部主题对它无效。

## 反例
```tsx
// 错误：直接把 Date 对象提交（序列化后带时区）；没有 min/max 允许选未来生日
<DatePicker
  visible={open}
  onConfirm={(d) => setBirthday(d)}
/>
```

## 示例
```tsx
import { DatePicker, List } from 'antd-mobile';
import dayjs from 'dayjs';
import { useState } from 'react';

export function BirthdayField({ value, onChange }: {
  value?: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <List>
        <List.Item arrow extra={value ?? '请选择'} onClick={() => setOpen(true)}>
          出生日期
        </List.Item>
      </List>

      <DatePicker
        visible={open}
        title="选择出生日期"
        precision="day"
        // 用本地时间构造范围，避免字符串解析差一天
        min={new Date(1900, 0, 1)}
        max={new Date()}
        value={value ? new Date(value) : undefined}
        onClose={() => setOpen(false)}
        onConfirm={(d) => {
          onChange(dayjs(d).format('YYYY-MM-DD')); // 格式化后再提交
          setOpen(false);
        }}
      />
    </>
  );
}
```
