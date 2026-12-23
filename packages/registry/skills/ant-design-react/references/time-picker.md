---
skill: ant-design-react
title: TimePicker
category: 数据录入
names: [TimePicker, TimePicker.RangePicker]
summary: 时间点与时间段选择器，支持步长限制、禁用时段与十二小时制
---

# `TimePicker` / `TimePicker.RangePicker`

> 返回目录：[index.md](../index.md)

## 用途
采集一天内的时间点或时间段，例如营业开始时间、预约时段、定时任务执行时刻。视觉上是带时钟图标的输入框，面板按时/分/秒分列滚动。

## 何时使用 / 何时不用
- 用：只需要时间、不涉及日期的字段。
- 用：需要分钟步长（每 15 分钟一档）。
- 用：需要禁用某些时段（不可预约的时段）。
- 不用：需要日期 + 时间 → 用 `DatePicker` 开 `showTime`。
- 不用：时长选择（如「2 小时」）→ 用 `Select` 或 `InputNumber`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` + `onChange(time, timeString)` | 受控值，dayjs 对象 | v5 用 dayjs，不再是 moment |
| `format` | 展示与取值格式 | 常用 `HH:mm`，提交用 `timeString` |
| `minuteStep` / `hourStep` | 分/时步长 | 步长与业务档位对齐 |
| `disabledTime` | 返回禁用时/分/秒的函数 | 返回 `{ disabledHours, disabledMinutes }` |
| `needConfirm` | 是否需点确认才生效 | v5.14+ 默认 `false`，滚动即选 |
| `RangePicker` 的 `value` | `[start, end]` 或 `null` | 清空回到 `null` |

## 使用规范
1. 具名导入 `import { TimePicker } from 'antd'`，区间用 `const { RangePicker } = TimePicker`。
2. 值是 dayjs 对象：回填字符串要先 `dayjs(str, 'HH:mm')`，直接传字符串面板会报错。
3. 提交给后端用第二个参数 `timeString` 或 `value.format('HH:mm')`，不要把对象塞进 JSON。
4. `format` 决定展示精度：`HH:mm` 时秒会被丢弃，跨端对齐前先确认后端精度。
5. 时间段要校验 `start < end`，`RangePicker` 不会替你拦截反向区间。
6. `needConfirm` 在旧版本默认 `true`，升级后行为变化会在选择时提前触发 `onChange`。

## 反例
```tsx
// 错误：用字符串当 value；提交时把 dayjs 对象直接发出去
<TimePicker value="09:00" onChange={(t) => submit({ start: t })} />
```

## 示例
```tsx
import { Form, TimePicker } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';

type Values = { slot: [Dayjs, Dayjs] | null };
const { RangePicker } = TimePicker;

export function BusinessHours({ onSubmit }: { onSubmit: (v: Values) => void }) {
  const [form] = Form.useForm<Values>();
  return (
    <Form form={form} layout="vertical" initialValues={{ slot: null }} onFinish={onSubmit}>
      <Form.Item name="slot" label="营业时段" rules={[{ required: true, message: '请选择时段' }]}>
        <RangePicker format="HH:mm" minuteStep={15} needConfirm={false}
          disabledTime={() => ({ disabledHours: () => [0, 1, 2, 3, 4, 5] })} />
      </Form.Item>
    </Form>
  );
}
```
