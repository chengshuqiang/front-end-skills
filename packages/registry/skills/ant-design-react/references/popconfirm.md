---
skill: ant-design-react
title: Popconfirm
category: 反馈
names: [Popconfirm]
summary: 气泡内的行内二次确认，用于删除、撤销等单条数据的轻量操作
---

# `Popconfirm`

> 返回目录：[index.md](../index.md)

## 用途
在触发元素旁弹出气泡问一句「确定删除该用户？」并给两个按钮，确认后立即执行。视觉比 `Modal` 轻，不遮挡上下文，适合表格行内、列表项上的单条操作。

## 何时使用 / 何时不用
- 用：行内删除、撤销、禁用等单条操作需要一句确认。
- 用：确认内容很短，不需要用户额外填写。
- 用：希望用户仍能看到被操作的那行数据。
- 不用：需要填理由或选项 → 用 `Modal`。
- 不用：影响面大的批量操作 → 用 `Modal.confirm` 列出影响范围。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `title` | 确认问句 | 写成「确定删除该用户？」 |
| `description` | 补充说明（如不可恢复） | 与 `title` 配合，别写太长 |
| `onConfirm` | 确认回调 | 返回 Promise 时按钮自动 loading |
| `okText` / `okButtonProps` | 按钮文案与属性 | 危险操作配 `okText="删除"` + `danger` |
| `open` + `onOpenChange` | 受控显示 | 外部控制时两者都要实现 |
| `disabled` | 禁用气泡 | 无权限时禁用而不是隐藏 |

## 使用规范
1. 具名导入 `import { Popconfirm } from 'antd'`，不要自己用 `Popover` 拼确认逻辑。
2. `onConfirm` 必须 `return` 异步 Promise，否则不会自动 loading，用户可连点多次。
3. 危险操作配 `okButtonProps={{ danger: true }}`，`okText` 写「删除」而不是「确定」。
4. 受控 `open` 时必须实现 `onOpenChange`，否则点确认后气泡不关闭。
5. 触发元素用可聚焦的 `Button`，不要包在裸 `div` 上，否则丢键盘可达性。
6. 深色主题下气泡背景走 `colorBgElevated`，不要自绘白色内容块。

## 反例
```tsx
// 错误：async 里没有 return，不会自动 loading，可被连点多次触发重复删除
<Popconfirm title="确定删除？" onConfirm={async () => { await del(id); }}><a>删除</a></Popconfirm>
```

## 示例
```tsx
import { Button, Popconfirm, Table } from 'antd';
import { useState } from 'react';
export function UserTable({ data }: { data: { id: string; name: string }[] }) {
  const [rows, setRows] = useState(data);
  const remove = async (id: string) => {
    await fetch(`/api/users/${id}`, { method: 'DELETE' });
    setRows((prev) => prev.filter((row) => row.id !== id));
  };
  const columns = [
    { title: '姓名', dataIndex: 'name' },
    {
      title: '操作',
      width: 120,
      render: (_: unknown, row: { id: string }) => (
        <Popconfirm title="确定删除该用户？" description="删除后无法恢复。" okText="删除"
          okButtonProps={{ danger: true }} onConfirm={() => remove(row.id)}>
          <Button type="link" danger>删除</Button>
        </Popconfirm>
      ),
    },
  ];
  return <Table rowKey="id" dataSource={rows} pagination={false} columns={columns} />;
}
```
