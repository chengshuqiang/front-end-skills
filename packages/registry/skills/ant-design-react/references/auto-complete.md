---
skill: ant-design-react
title: AutoComplete
category: 数据录入
names: [AutoComplete]
summary: 允许自由输入的输入联想框，用于搜索历史、邮箱后缀与模糊建议
---

# `AutoComplete`

> 返回目录：[index.md](../index.md)

## 用途
在输入框下方给出候选建议，但允许用户提交任意输入，例如搜索历史、邮箱后缀、模糊匹配的员工名。视觉上是一个普通输入框，聚焦或输入时下方弹出候选列表。

## 何时使用 / 何时不用
- 用：候选只是建议，用户可输入列表外的值。
- 用：需要远程搜索联想（成员、地址、历史记录）。
- 用：需要「后缀补全」（`@qq.com`）。
- 不用：只能从候选中选择 → 用 `Select`。
- 不用：需要在输入框内插入结构化实体（@人）→ 用 `Mentions`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` + `onChange(text)` | 受控值，回调是字符串 | 不是 `e.target.value` |
| `options` | `{ value, label }[]` | 必须 `useMemo`，渲染期重建会闪烁 |
| `onSearch(text)` | 输入变化时触发 | 远程搜索在这里发请求并做防抖 |
| `onSelect(value)` | 选中候选项 | 与 `onChange` 区分「输入」与「选中」 |
| `filterOption` | 本地过滤函数 | 远程搜索时必须返回 `false` |
| `allowClear` | 清空按钮 | 清空后 `onChange` 给空串 |

## 使用规范
1. 具名导入 `import { AutoComplete } from 'antd'`，选项类型用 `AutoCompleteProps['options']`。
2. `onChange` 拿到的是字符串，需要区分「用户输入」与「选中候选项」就用 `onSelect`。
3. `options` 用 `useMemo` 或来自稳定缓存，每次渲染新建数组会让下拉在输入时跳动。
4. 远程搜索设 `filterOption={false}` 并对 `onSearch` 防抖（300ms 左右），否则每敲一个字都请求。
5. 请求要做竞态保护，慢响应可能覆盖新关键词的结果。
6. 输入值会原样提交，服务端必须校验，不能假设它一定在候选列表里。

## 反例
```tsx
// 错误：options 内联生成 + 远程搜索没关本地过滤，输入时列表乱跳且常为空
<AutoComplete options={users.map((u) => ({ value: u.name }))} onSearch={fetchUsers} />
```

## 示例
```tsx
import { AutoComplete, type AutoCompleteProps } from 'antd';
import { useMemo, useState } from 'react';
export function MemberSearch({ users, onPick }: {
  users: { id: string; name: string }[];
  onPick: (name: string) => void;
}) {
  const [value, setValue] = useState('');
  const options = useMemo<AutoCompleteProps['options']>(
    () => users.map((u) => ({ value: u.name, label: `${u.name}（${u.id}）` })), [users]);

  return (
    <AutoComplete
      value={value}
      options={options}
      allowClear
      style={{ width: 260 }}
      placeholder="搜索成员姓名"
      filterOption={(input, option) => String(option?.value ?? '').includes(input)}
      onChange={(next) => setValue(next)}
      onSelect={(name) => onPick(name)}
    />
  );
}
```
