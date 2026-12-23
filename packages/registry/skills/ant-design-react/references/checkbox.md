---
skill: ant-design-react
title: Checkbox
category: 数据录入
names: [Checkbox, Checkbox.Group]
summary: 多选与批量勾选控件，支持半选态表达「部分选中」
---

# `Checkbox` / `Checkbox.Group`

> 返回目录：[index.md](../index.md)

## 用途
在一组互不排斥的选项中多选，例如兴趣标签、批量选择行、同意协议。视觉上是方框内打勾，`indeterminate` 呈横线表示「部分选中」，常用于树形或全选关联。

## 何时使用 / 何时不用
- 用：多个选项可以同时成立（通知渠道、权限点）。
- 用：表格批量操作前的行勾选。
- 用：需要「全选」与「部分选中」的三态表达。
- 不用：选项互斥只能选一个 → 用 `Radio`。
- 不用：需要立即生效且只有开/关两态 → 用 `Switch`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `checked` + `onChange(e)` | 单个勾选，取值 `e.target.checked` | 受控必须成对，`checked` 不是 `value` |
| `Checkbox.Group` 的 `value` | 选中值数组 | 回调 `onChange(checkedValues)` 直接给数组 |
| `indeterminate` | 半选态（横线） | 只是视觉，`checked` 仍需自己推导 |
| `options` | `{ label, value, disabled }[]` | 用 `options` 比手写子项更易维护 |
| `disabled` | 禁用，Group 上设置可整体禁用 | 单值禁用写在子项上 |
| `Checkbox.Group` 的 `name` | 与 `Form.Item` 配合 | 由 Form 托管时不要手传 `value` |

## 使用规范
1. 具名导入 `import { Checkbox } from 'antd'`，分组用 `Checkbox.Group` 属性访问。
2. 单个 `Checkbox` 用 `checked`，分组用 `value` 数组，两套受控写法别混用。
3. 「全选」勾选框要自己算 `checked = 全选中` 与 `indeterminate = 部分选中`，组件不会自动推导。
4. 在 `Form.Item` 里用 `Checkbox.Group`，值的类型是数组，`rules` 里判空用 `{ required: true, type: 'array' }`。
5. `options` 中的 `value` 类型要与 `Form` 初值一致，数字 id 与字符串 id 混用会导致回显失败。
6. 批量操作后要清空已失效的选中值（数据刷新后 id 可能消失）。

## 反例
```tsx
// 错误：全选用 value 而非 checked；半选态没配 indeterminate，视觉与数据不一致
<Checkbox value={allChecked} onChange={onToggleAll}>全选</Checkbox>
```

## 示例
```tsx
import { Checkbox, type CheckboxProps } from 'antd';
import { useState } from 'react';

export function ChannelPicker({ options }: { options: { label: string; value: string }[] }) {
  const [checked, setChecked] = useState<string[]>(['sms']);
  const all = options.length > 0 && checked.length === options.length;
  const some = checked.length > 0 && !all;
  const toggleAll: CheckboxProps['onChange'] = (e) =>
    setChecked(e.target.checked ? options.map((o) => o.value) : []);
  return (
    <div>
      <Checkbox checked={all} indeterminate={some} onChange={toggleAll}>全选</Checkbox>
      <Checkbox.Group value={checked} options={options} style={{ marginTop: 12 }}
        onChange={(values) => setChecked(values as string[])} />
    </div>
  );
}
```
