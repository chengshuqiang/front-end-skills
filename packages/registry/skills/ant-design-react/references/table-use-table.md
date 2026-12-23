---
skill: ant-design-react
title: Table.useTable()
category: hooks / 实例 API / 图标
names: [Table.useTable()]
summary: 表格实例 hook，用于命令式控制滚动位置、重置滚动与选中状态（较新版本）
---

# `Table.useTable()`

> 返回目录：[index.md](../index.md)

## 用途
把表格的滚动、选中这类命令式操作从状态管理里解耦：例如新增一行后滚到该行、切换筛选后回到顶部。它返回一个与表格绑定的实例，方法调用直接作用于内部滚动容器。

## 何时使用 / 何时不用
- 用：新增数据后需要滚动定位到新行。
- 用：筛选变化后要把表格滚回顶部。
- 用：需要在外部清空勾选而不手写 `selectedRowKeys`。
- 不用：普通渲染与分页 → 用受控 props 即可。
- 不用：低版本 antd → 该 API 可能不存在，以安装版本的类型定义为准。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `const [table] = Table.useTable()` | 取实例（形态随版本略有差异） | 以安装版本类型定义为准 |
| 绑定 | 把实例传给 `Table` 对应属性 | 未绑定则方法没有目标 |
| `scrollTo({ index })` | 滚到第 N 行 | 必须配数值 `scroll.y` 才有滚动容器 |
| `clearSelected()` | 清空内部勾选 | 与受控 `selectedRowKeys` 同时用要手动同步 |
| 版本约束 | 较新版本才提供 | 低版本改用 `ref` + `scrollIntoView` |

## 使用规范
1. 先在 `package.json` 确认 antd 版本是否导出该 hook，不支持时用 `ref` 操作滚动容器。
2. 表格必须配置数值 `scroll.y`，否则没有内部滚动容器，滚动类方法全部无效。
3. 清空选中后要同步自己的 `selectedRowKeys`，否则界面已清空但提交仍带旧 key。
4. 与虚拟滚动（`virtual`）同用时，定位受渲染窗口限制，可能要先加载对应数据再滚。
5. 命令式调用只放在事件回调或 effect 里，渲染期调用会与内部测量冲突。
6. 滚动定位依赖稳定的 `rowKey`，数据刷新后行对象变化、用下标定位会滚到错误位置。

## 反例
```tsx
// 错误：没有 scroll.y 就没有滚动容器，scrollTo 不生效；清空选中未同步受控状态
const [table] = Table.useTable();
table?.scrollTo?.({ index: 10 });
<Table rowKey="id" dataSource={rows} columns={columns} />;
```

## 示例
```tsx
import { Button, Space, Table } from 'antd';
import { useState } from 'react';

type Task = { id: string; name: string; status: 'todo' | 'done' };
export function TaskTable({ initial }: { initial: Task[] }) {
  const [rows, setRows] = useState<Task[]>(initial);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [table] = Table.useTable();
  const addTask = () => {
    setRows((prev) => [...prev, { id: `t-${Date.now()}`, name: '新任务', status: 'todo' }]);
    table?.scrollTo?.({ index: rows.length });
  };
  return (
    <Space direction="vertical" style={{ width: 480 }}>
      <Button type="primary" onClick={addTask}>新增任务</Button>
      <Button onClick={() => { table?.clearSelected?.(); setSelectedRowKeys([]); }}>清空选择</Button>
      <Table<Task> rowKey="id" dataSource={rows} scroll={{ y: 240 }} pagination={false}
        columns={[{ title: '任务', dataIndex: 'name' }, { title: '状态', dataIndex: 'status' }]}
        rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }} />
    </Space>
  );
}
```
