---
skill: ant-design-react
title: TreeSelect
category: 数据录入
names: [TreeSelect]
summary: 下拉式树形选择器，用于从部门、类目等层级数据中挑选一项或多项
---

# `TreeSelect`

> 返回目录：[index.md](../index.md)

## 用途
在下拉面板中以树形结构选择节点，例如归属部门、商品类目。视觉上是一个选择框，展开后是带展开箭头的树，可单选、多选或父子联动勾选。

## 何时使用 / 何时不用
- 用：数据是层级结构，但只需要选节点、不需要路径展示。
- 用：需要多选并勾选父节点连带子节点（`treeCheckable`）。
- 用：需要远程懒加载子节点。
- 不用：需要展示完整层级路径 → 用 `Cascader`。
- 不用：只需扁平多选 → 用 `Select mode="multiple"`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `treeData` | 树数据，默认字段 `title` / `value` / `children` | 字段不一致时用 `fieldNames` 映射 |
| `value` + `onChange(value)` | 受控值，多选为数组 | 勾选模式下提交的是节点集合 |
| `treeCheckable` | 显示复选框，支持父子联动 | 配合 `treeCheckStrictly` 可取消联动 |
| `showCheckedStrategy` | `SHOW_ALL` / `SHOW_PARENT` / `SHOW_CHILD` | 决定提交父节点还是子节点 |
| `loadData` | 异步加载子节点 | 需要回写 `treeData` 与节点 `loading` |
| `fieldNames` | 自定义字段映射 | 后端字段为 `name/id` 时必配 |

## 使用规范
1. 具名导入 `import { TreeSelect } from 'antd'`，常量从 `TreeSelect.SHOW_PARENT` 取。
2. `treeData` 必须 `useMemo` 或来自稳定缓存，每次渲染重建会让展开状态与选中态丢失。
3. 勾选模式下先确定 `showCheckedStrategy`：提交父节点用 `SHOW_PARENT`，否则后端可能收到一堆子 id。
4. 后端字段是 `name/id` 时用 `fieldNames={{ label: 'name', value: 'id' }}`，不要手工映射整棵树。
5. `loadData` 里必须把新 `children` 与 `loading: false` 写回，直接修改原数组不会触发重渲染。
6. 多选值里可能包含已删除节点，回填前用 `treeData` 过滤一遍避免出现「鬼标签」。

## 反例
```tsx
// 错误：treeData 内联生成导致展开态丢失；勾选模式未设策略，提交了一堆子节点 id
<TreeSelect treeCheckable treeData={buildTree(raw)} value={ids} onChange={setIds} />
```

## 示例
```tsx
import { TreeSelect } from 'antd';
import { useState } from 'react';

type Dept = { id: string; name: string; children?: Dept[] };

export function DeptSelect({ data, onChange }: { data: Dept[]; onChange: (ids: string[]) => void }) {
  const [ids, setIds] = useState<string[]>([]);
  return (
    <TreeSelect
      treeData={data}
      fieldNames={{ label: 'name', value: 'id' }}
      value={ids}
      treeCheckable
      showCheckedStrategy={TreeSelect.SHOW_PARENT}
      treeDefaultExpandAll
      placeholder="选择归属部门"
      style={{ width: 280 }}
      onChange={(value) => { setIds(value); onChange(value); }}
    />
  );
}
```
