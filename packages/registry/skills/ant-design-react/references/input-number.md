---
skill: ant-design-react
title: InputNumber
category: 数据录入
names: [InputNumber]
summary: 带步进与精度控制的数值输入框，用于金额、数量、比例等数字化字段
---

# `InputNumber`

> 返回目录：[index.md](../index.md)

## 用途
采集数值型字段，例如金额、库存数量、折扣比例。视觉上是带上下步进箭头的输入框，右侧可挂单位，失焦时按 `precision` 自动补齐小数。相比 `Input` 它能天然保证类型是 `number`。

## 何时使用 / 何时不用
- 用：字段本质是数字，且需要上下界（库存 0~9999）。
- 用：金额、比例等需要固定小数位与千分位展示。
- 用：需要键盘步进微调（`step` + 方向键）。
- 不用：编号、手机号等「长得像数字的字符串」→ 用 `Input`。
- 不用：只是几个固定数值 → 用 `Select` 或 `Radio.Group`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` + `onChange(value)` | 受控值，回调参数为 `number \| null` | 清空时是 `null`，不是 `0` 也不是空串 |
| `min` / `max` | 数值上下界 | 越界时自动夹取，但不会提示用户 |
| `precision` | 小数位数 | 只影响显示与失焦补位，不四舍五入提交值 |
| `step` | 步进量 | 默认 `1`，金额场景常配 `0.01` |
| `formatter` / `parser` | 展示格式化与回解析 | 必须成对，只写 `formatter` 会导致无法输入 |
| `stringMode` | 以字符串返回高精度值 | 超过 `Number.MAX_SAFE_INTEGER` 时必开 |

## 使用规范
1. 具名导入 `import { InputNumber } from 'antd'`，不要为了一个数字框引入整包组件。
2. 受控值类型是 `number | null`：判空用 `value == null`，不要用 `!value`，否则 0 被当成空。
3. `formatter` 与 `parser` 必须同时提供，只给 `formatter` 会把千分位逗号带进值里导致解析失败。
4. 表单里校验用 `rules={[{ type: 'number', min: 0 }]}`，写 `type: 'string'` 会误报。
5. 与后端交互时统一在提交处做 `Number(value.toFixed(precision))`，避免浮点尾差。
6. `max` 只是 UI 夹取，用户仍可能通过接口写入越界值，服务端要再兜一层。

## 反例
```tsx
// 错误：判空用 !value 把 0 当成空；只写 formatter 不带 parser 导致输入被逗号污染
<InputNumber value={price} onChange={(v) => setPrice(v || 0)} formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
```

## 示例
```tsx
import { Form, InputNumber } from 'antd';

type PriceValues = { price: number | null; discount: number | null };

export function PriceForm({ onSubmit }: { onSubmit: (v: PriceValues) => void }) {
  const [form] = Form.useForm<PriceValues>();
  return (
    <Form form={form} layout="vertical" initialValues={{ price: null, discount: 100 }} onFinish={onSubmit}>
      <Form.Item name="price" label="单价（元）" rules={[{ type: 'number', min: 0, message: '不能为负' }]}>
        <InputNumber style={{ width: 200 }} min={0} precision={2} step={0.01} placeholder="0.00" />
      </Form.Item>
      <Form.Item name="discount" label="折扣（%）">
        <InputNumber style={{ width: 200 }} min={1} max={100} precision={0} />
      </Form.Item>
    </Form>
  );
}
```
