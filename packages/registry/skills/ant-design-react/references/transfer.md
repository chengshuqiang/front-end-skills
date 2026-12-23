---
skill: ant-design-react
title: Transfer
category: 数据录入
names: [Transfer]
summary: 左右两栏的穿梭选择器，用于成员分配、权限授予等批量转移场景
---

# `Transfer`

> 返回目录：[index.md](../index.md)

## 用途
在「待选」与「已选」两栏之间批量移动条目，例如给角色分配成员、给项目分配权限点。视觉上是左右两个列表面板，中间是方向按钮，顶部带搜索框。

## 何时使用 / 何时不用
- 用：候选集较大且需要反复对比（成员、权限）。
- 用：需要批量移动并看到已选全量。
- 用：两侧都需要搜索过滤。
- 不用：候选少于 10 个 → 用 `Checkbox.Group`。
- 不用：只需在下拉里多选 → 用 `Select mode="multiple"`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `dataSource` | 全量数据，需含 `key` | 缺 `key` 会渲染空列表 |
| `targetKeys` + `onChange(nextKeys, direction, moveKeys)` | 已选 key 数组 | 必须受控，方向为 `left`/`right` |
| `titles` | 两栏标题 | 默认无标题，建议给出业务语义 |
| `render` | 自定义条目展示 | 返回节点，不要返回纯对象 |
| `showSearch` | 是否显示搜索框 | 结合 `filterOption` 做本地过滤 |
| `rowKey` | 自定义主键字段 | v5 支持非 `key` 字段，需显式指定 |

## 使用规范
1. 具名导入 `import { Transfer } from 'antd'`，`dataSource` 的类型用 `TransferProps['dataSource']`。
2. `targetKeys` 必须受控，并在 `onChange` 里写回 state，否则移动后条目会回弹。
3. `dataSource` 里的 `key` 必须唯一且为字符串，数字 id 会因类型不一致导致条目重复或丢失。
4. 数据量大（>1000）时开 `listStyle` 固定高度并配 `showSearch`，否则面板会撑到很长。
5. 分页拉取数据时注意：`targetKeys` 里可能包含当前页之外的 key，不要用本页数据整体覆盖。
6. 提交前用 `targetKeys` 反查表单值，不要把 `dataSource` 全量提交给后端。

## 反例
```tsx
// 错误：targetKeys 未受控，移动后回弹；dataSource 缺 key 字段导致两栏都空
<Transfer dataSource={rows.map((r) => ({ name: r.name }))} onChange={(keys) => save(keys)} />
```

## 示例
```tsx
import { Transfer, type TransferProps } from 'antd';
import { useMemo, useState } from 'react';

type Row = { key: string; name: string; dept: string };

export function MemberTransfer({ all, onSubmit }: { all: Row[]; onSubmit: (keys: string[]) => void }) {
  const [targetKeys, setTargetKeys] = useState<string[]>([]);
  const dataSource = useMemo<TransferProps['dataSource']>(() => all, [all]);

  return (
    <Transfer
      dataSource={dataSource}
      targetKeys={targetKeys}
      titles={['候选人', '已分配']}
      showSearch
      listStyle={{ width: 260, height: 320 }}
      render={(item) => `${item.name}（${item.dept}）`}
      onChange={(next) => {
        setTargetKeys(next as string[]);
        onSubmit(next as string[]);
      }} />
  );
}
```
