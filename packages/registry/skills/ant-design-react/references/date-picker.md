---
skill: ant-design-react
title: DatePicker
category: 数据录入
names: [DatePicker, DatePicker.RangePicker]
summary: 日期与日期区间选择器，支持快捷区间、禁用日期与多语言格式化
---

# `DatePicker` / `DatePicker.RangePicker`

> 返回目录：[index.md](../index.md)

## 用途
采集单个日期或一段日期区间，例如生效日期、报表统计范围。视觉上是带日历图标的输入框，点开后是月份网格与时间面板，区间模式为双输入框联动。

## 何时使用 / 何时不用
- 用：需要精确到日的单个字段。
- 用：报表筛选需要区间，配 `presets` 提供「近 7 天」。
- 用：需要按业务禁用（不能选未来、只能选工作日）。
- 不用：只需要时间点 → 用 `TimePicker`。
- 不用：区间只是几个枚举档位 → 用 `Segmented`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` + `onChange(date, dateString)` | 受控值，dayjs 对象 | v5 用 dayjs，不再是 moment |
| `format` | 展示格式字符串 | 提交用 `dateString` 或 `date.format()` |
| `picker` | `date` / `week` / `month` / `quarter` / `year` | 默认 `date` |
| `disabledDate` | `(current) => boolean` | 返回 true 的日期不可选 |
| `presets` | 快捷区间 `[{ label, value }]` | 5.x 提供，替代手写快捷按钮 |
| `showTime` | 是否带时间选择 | 开启后值精确到秒，注意时区 |

## 使用规范
1. 具名导入 `import { DatePicker } from 'antd'`，区间用 `const { RangePicker } = DatePicker`。
2. 值是 dayjs 对象：清空回调为 `null` 而非空串，判空用 `value == null`。
3. `initialValues` 里必须放 dayjs 对象，从字符串回填要先 `dayjs(str)`，否则面板打不开。
4. 提交前统一 `format('YYYY-MM-DD')`，不要把 dayjs 对象直接塞进 JSON（会变成 ISO 串或空对象）。
5. 区间校验 `start <= end`：用 `disabledDate` 约束结束日期不早于开始日期。
6. 语言包由 `ConfigProvider locale` 提供，不要只 `import 'dayjs/locale/zh-cn'` 却忘记 `dayjs.locale()`。

## 反例
```tsx
// 错误：value 传字符串面板无法展开；提交时把 dayjs 对象直接发给后端
<DatePicker value={form.startDate} onChange={(d) => submit({ start: d })} />
```

## 示例
```tsx
import { DatePicker, Form } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';

const { RangePicker } = DatePicker;
type Values = { range: [Dayjs, Dayjs] };

export function ReportFilter({ onQuery }: { onQuery: (s: string, e: string) => void }) {
  const [form] = Form.useForm<Values>();
  return (
    <Form form={form} layout="inline" initialValues={{ range: [dayjs().subtract(6, 'day'), dayjs()] }}
      onFinish={(v) => onQuery(v.range[0].format('YYYY-MM-DD'), v.range[1].format('YYYY-MM-DD'))}>
      <Form.Item name="range" label="统计区间" rules={[{ required: true, message: '请选择区间' }]}>
        <RangePicker allowClear disabledDate={(d) => d.isAfter(dayjs(), 'day')}
          presets={[{ label: '近 7 天', value: [dayjs().subtract(6, 'day'), dayjs()] }]} />
      </Form.Item>
    </Form>
  );
}
```
