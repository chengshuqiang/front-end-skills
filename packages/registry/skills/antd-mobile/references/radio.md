---
skill: antd-mobile
title: Radio
category: 数据录入
names: [Radio]
summary: 互斥单选控件，成组使用 Radio.Group 受控管理唯一选中值
---

# `Radio`

> 返回目录：[index.md](../index.md)

## 用途
在一组互斥选项中选出唯一一个，例如性别、支付方式、配送方式。`Radio.Group` 统一管理选中值，值是单个标量而非数组。它适合选项数量适中（3~6 个）且需要明确「只能选一个」语义的表单字段。

## 何时使用 / 何时不用
- 用：性别、证件类型、支付方式等互斥字段。
- 用：选项需要配副文案说明（每种支付方式的优惠说明）。
- 用：默认值明确、用户大多直接确认的字段。
- 不用：选项只有 2 个且语义是「开 / 关」，改用 `Switch` 或 `Checkbox`。
- 不用：选项 2~8 个且希望用标签块展示（筛选偏好），改用 `Selector`。
- 不用：选项超过 10 个，改用 `Picker` 弹层选择。
- 不用：需要多选，改用 `Checkbox`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `Radio.Group` `value` | 当前选中值 | 受控，配 `onChange` |
| `Radio.Group` `onChange` | 选中变化回调 | 参数为选中项的 `value`（标量，不是数组） |
| `Radio.Group` `disabled` | 整组禁用 | 禁用时保持选中态展示，不要清空 |
| `Radio` `value` | 该选项的值 | 必填，缺失时无法被选中 |
| `Radio` `disabled` | 单项禁用 | 如「余额不足」的支付方式要禁用并说明 |
| `Radio` `children` | 选项文案 | 文案可点，点击区域应覆盖整行 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则单选圆点尺寸与选中色失效，可能显示成空白圆圈。
2. 成组使用时必须给每个 `Radio` 传 `value`，否则点击无反应，这是最常见的错因。
3. `value` 的类型要与选项值一致（数字 / 字符串不要混），`1` 与 `'1'` 不相等会导致回显不上。
4. 在 `Form.Item` 内使用 `Radio.Group` 时字段值是标量，`rules` 里用 `required` 即可，不要写数组校验。
5. 默认值要给出：业务上有默认选项的字段应显式设默认，避免用户漏选导致提交失败。
6. 单项禁用（如某支付方式不可用）要在文案里说明原因，只置灰会让用户反复点击。
7. 选项超过 6 个改用 `Picker`，一列单选按钮会显著拉长页面。
8. 点击整行（`List.Item` 包 `Radio`）时不要再给 `List.Item` 绑 `onClick`，会与 `Radio` 的点击重复触发。

## 反例
```tsx
// 错误：Radio 没有 value，点不动；value 类型混用（数字 vs 字符串）导致回显失败
<Radio.Group value={1} onChange={setPay}>
  <Radio>微信支付</Radio>
  <Radio>支付宝</Radio>
</Radio.Group>
```

## 示例
```tsx
import { List, Radio, Space } from 'antd-mobile';
import { useState } from 'react';

const PAYMENTS = [
  { value: 'wechat', label: '微信支付', desc: '推荐使用，支持零钱与银行卡' },
  { value: 'alipay', label: '支付宝', desc: '支持花呗分期' },
  { value: 'balance', label: '账户余额', desc: '余额 ¥12.00', disabled: true },
];

export function PaymentPicker({ amount }: { amount: string }) {
  const [pay, setPay] = useState<string>('wechat'); // 给默认值

  return (
    <List header={`应付 ${amount}`}>
      <Radio.Group value={pay} onChange={(v) => setPay(v as string)}>
        <Space direction="vertical" block>
          {PAYMENTS.map((p) => (
            <List.Item key={p.value} description={p.desc}>
              {/* 每个 Radio 必须带 value，否则无法选中 */}
              <Radio value={p.value} disabled={p.disabled}>{p.label}</Radio>
            </List.Item>
          ))}
        </Space>
      </Radio.Group>
    </List>
  );
}
```
