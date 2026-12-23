---
skill: ant-design-react
title: Tree
category: 数据展示
names: [Tree]
summary: 层级数据的树形展示，用于目录、组织架构与权限勾选等嵌套结构
---

# `Tree`

> 返回目录：[index.md](../index.md)

## 用途
以可展开的树形结构展示层级数据，例如目录树、组织架构、权限点。视觉上是带展开箭头与缩进的节点列表，可勾选、拖拽、异步加载。

## 何时使用 / 何时不用
- 用：数据是真层级（目录、部门），需要逐层展开。
- 用：需要父子联动的权限勾选（`checkable`）。
- 用：需要拖拽调整层级（`draggable`）。
- 不用：只是要在下拉里选层级项 → 用 `TreeSelect`。
- 不用：只需一层折叠展示 → 用 `Collapse`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `treeData` | `{ title, key, children }[]` | 字段不同用 `fieldNames` 映射 |
| `checkable` | 显示复选框 | 父子联动时 `onCheck` 只给全选集合 |
| `checkedKeys` + `onCheck` | 受控勾选集合 | 受控后必须写回 state，否则无法勾选 |
| `expandedKeys` + `onExpand` | 受控展开集合 | 受控后需自己维护，否则点了不展开 |
| `loadData` | 异步加载子节点 | 需把 `children` 与 `isLeaf: false` 写回 |
| `checkStrictly` | 取消父子联动 | 开启后 `onCheck` 返回 `{ checked, halfChecked }` |

## 使用规范
1. 具名导入 `import { Tree } from 'antd'`，`treeData` 用 `useMemo` 或来自稳定缓存。
2. `checkedKeys`、`expandedKeys`、`selectedKeys` 一旦受控就必须在回调里写回 state，否则交互失效。
3. 父子联动模式下 `onCheck` 只返回全选节点，半选父节点在 `halfCheckedKeys`，提交权限时要一起带上。
4. `loadData` 里必须把 `children` 写回 `treeData` 对应节点，并置 `isLeaf`，直接 mutate 原数组不会重渲染。
5. 后端字段是 `name/id` 时用 `fieldNames={{ title: 'name', key: 'id' }}`，不要整树手工映射。
6. 节点多（>200）时给 `height` 开启虚拟滚动，否则展开后滚动卡顿。

## 反例
```tsx
// 错误：checkedKeys 受控但 onCheck 没写回 state，勾选后立刻回弹；loadData 直接 mutate
<Tree checkable treeData={data} checkedKeys={checked} loadData={(node) => { node.children = list; }} />
```

## 示例
```tsx
import { Tree, type TreeDataNode } from 'antd';
import { useMemo, useState } from 'react';

export function PermissionTree({ nodes, onSave }: { nodes: TreeDataNode[]; onSave: (keys: string[]) => void }) {
  const [checked, setChecked] = useState<string[]>([]);
  const treeData = useMemo(() => nodes, [nodes]);
  return (
    <Tree
      checkable
      height={320}
      defaultExpandAll
      treeData={treeData}
      checkedKeys={checked}
      onCheck={(keys, info) => {
        const next = (Array.isArray(keys) ? keys : keys.checked) as string[];
        setChecked(next);
        onSave([...next, ...(info.halfCheckedKeys ?? [])] as string[]);
      }}
    />
  );
}
```
