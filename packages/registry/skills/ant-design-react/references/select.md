---
skill: ant-design-react
title: Select
category: 数据录入
names: [Select]
summary: 从固定或远程集合中单选多选的控件，支持搜索、分组与标签模式
---

# `Select`

> 返回目录：[index.md](../index.md)

## 用途
从一组候选项中挑选一个或多个值，例如负责人、状态筛选、标签集合。视觉上是带箭头的选择框，点开后弹出下拉面板，支持搜索过滤、分组标题与多选标签。

## 何时使用 / 何时不用
- 用：候选超过 5 个，用 `Radio` 会撑爆布局。
- 用：需要搜索过滤的远程数据（用户、商品）。
- 用：需要多选并以标签形式回显。
- 不用：只有 2~4 个固定选项 → 用 `Radio.Group` 或 `Segmented`。
- 不用：选项之间是层级多级关系 → 用 `Cascader` 或 `TreeSelect`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` + `onChange(value)` | 受控值，多选为数组 | `labelInValue` 时是 `{ value, label }` 对象 |
| `options` | `{ label, value, disabled }[]` | 必须 `useMemo` 或提到组件外，否则每次渲染重建 |
| `mode` | `multiple` / `tags` / `combobox` | `tags` 允许输入新值，注意去重 |
| `showSearch` + `filterOption` | 搜索与本地过滤函数 | 远程搜索时必须 `filterOption={false}` |
| `loading` | 下拉加载态 | 远程搜索时与请求状态联动 |
| `optionFilterProp` | 按哪个字段过滤，常用 `label` | 不写会按 `value` 过滤，中文搜不到 |

## 使用规范
1. 具名导入 `import { Select } from 'antd'`，选项类型可用 `SelectProps['options']` 约束。
2. `options` 不要写在 JSX 里：每次渲染生成新数组会让下拉在输入时闪回顶部并丢失滚动位置。
3. 远程搜索时 `filterOption={false}` 并在 `onSearch` 里请求，否则本地过滤会把远程结果再筛一遍导致空列表。
4. `value` 类型要与 `options` 的 `value` 类型一致（`string` 与 `number` 不互通），否则回显为空。
5. 多选值变化后要清理不存在于当前选项的旧值，避免提交脏 id。
6. 下拉面板挂在 `body`，`getPopupContainer` 指向滚动容器时才会跟随滚动。

## 反例
```tsx
// 错误：options 内联生成导致每次输入都重建；远程搜索没关本地过滤，结果被二次筛空
<Select options={list.map((u) => ({ label: u.name, value: u.id }))} showSearch onSearch={fetchUsers} />
```

## 示例
```tsx
import { Select, type SelectProps } from 'antd';
import { useMemo } from 'react';

type User = { id: string; name: string };

export function OwnerSelect({ users, onChange }: { users: User[]; onChange: (id: string) => void }) {
  const options = useMemo<SelectProps['options']>(
    () => users.map((u) => ({ label: u.name, value: u.id })), [users]);
  return (
    <Select showSearch allowClear optionFilterProp="label" options={options}
      style={{ width: 240 }} placeholder="选择负责人" onChange={onChange} />
  );
}
```
