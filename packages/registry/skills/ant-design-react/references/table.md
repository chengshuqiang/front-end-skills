---
skill: ant-design-react
title: Table
category: 数据展示
names: [Table]
summary: 结构化数据的行列展示表格，支持排序筛选、分页、行选择与虚拟滚动
---

# `Table`

> 返回目录：[index.md](../index.md)

## 用途
把结构化数据按列展示，并提供排序、筛选、分页、行选择与固定列。视觉上是带表头、斑马纹（可选）与分页器的数据网格，是中后台最主要的信息载体。

## 何时使用 / 何时不用
- 用：多条同类记录需要按字段横向对比（订单、用户、日志）。
- 用：需要服务端分页/排序/筛选的大数据集。
- 用：需要对行批量操作（勾选后删除、导出）。
- 不用：只是少量只读字段 → 用 `Descriptions`。
- 不用：卡片式图文流或纯树形结构 → 用 `List` 或 `Tree`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `rowKey` | 行唯一标识，字符串或函数 | 不写会告警，勾选与展开错乱 |
| `columns` | `{ title, dataIndex, render, width }[]` | 必须 `useMemo`，否则筛选状态丢失 |
| `pagination` | 分页配置或 `false` | 服务端分页用 `{ current, pageSize, total }` 受控 |
| `onChange(pagination, filters, sorter)` | 分页/排序/筛选变化 | 服务端模式下在此发请求 |
| `rowSelection` | 行选择配置 | 跨页保留需自己维护 `selectedRowKeys` |
| `scroll` / `virtual` | 横向滚动与虚拟滚动 | `virtual` 需数值型 `scroll.y` |

## 使用规范
1. 具名导入 `import { Table } from 'antd'`，列类型用 `TableProps<Row>['columns']` 约束。
2. `rowKey` 必填且唯一：用业务 id，不要用数组下标，否则排序后勾选与展开状态错位。
3. `columns` 用 `useMemo` 包裹，避免每次渲染重建导致筛选下拉重置、列宽抖动。
4. 服务端模式要把 `current/pageSize` 与 `sorter.order` 写回 state，否则排序箭头会回弹。
5. 固定列必须配 `scroll.x`，否则 `fixed` 不生效；大数据集开 `virtual` 时必须给数值 `scroll.y`。
6. `render` 只做展示，不要在里面发请求或 `setState`；数据请求放 effect 并用 `AbortController` 丢弃过期响应。

## 反例
```tsx
// 错误：缺 rowKey、columns 内联创建、onChange 里把页码强制重置为 1
<Table dataSource={list} columns={[{ title: '名称', dataIndex: 'name', sorter: true }]} onChange={() => setPage(1)} />
```

## 示例
```tsx
import { Table, type TableProps } from 'antd';
import { useEffect, useMemo, useState } from 'react';
type Row = { id: string; no: string; amount: number };
export function OrderTable() {
  const [data, setData] = useState<{ list: Row[]; total: number }>({ list: [], total: 0 });
  const [page, setPage] = useState({ current: 1, pageSize: 20 });
  const columns = useMemo<TableProps<Row>['columns']>(() => [
    { title: '订单号', dataIndex: 'no' },
    { title: '金额', dataIndex: 'amount', sorter: true },
  ], []);
  useEffect(() => {
    const ac = new AbortController();
    fetch(`/api/orders?page=${page.current}&size=${page.pageSize}`, { signal: ac.signal })
      .then((r) => r.json()).then(setData).catch(() => undefined);
    return () => ac.abort();
  }, [page]);

  return (
    <Table<Row> rowKey="id" columns={columns} dataSource={data.list}
      pagination={{ ...page, total: data.total }}
      onChange={(p) => setPage({ current: p.current ?? 1, pageSize: p.pageSize ?? 20 })} />
  );
}
```
