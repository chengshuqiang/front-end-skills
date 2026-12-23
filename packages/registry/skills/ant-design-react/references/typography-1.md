---
skill: ant-design-react
title: Typography
category: 数据展示
names: [Typography, Typography.Title, Typography.Text, Typography.Paragraph, Typography.Link]
summary: 文本排版组件族，统一标题正文样式并内置省略、复制与可编辑能力
---

# `Typography`

> 返回目录：[index.md](../index.md)

## 用途
在数据展示场景里统一处理文本的层级与溢出，例如详情标题、列表描述、表格里的长文本。视觉上提供标题、正文、链接、代码四种形态，并自带省略与复制交互。

## 何时使用 / 何时不用
- 用：需要多行文本折叠（`ellipsis={{ rows: 2, expandable: true }}`）。
- 用：需要「复制」便捷操作（ID、链接、密钥）。
- 用：需要用语义色表达次要/警示文案（`type`）。
- 不用：只是数值指标 → 用 `Statistic`。
- 不用：需要交互式富文本 → 用编辑器组件。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `ellipsis` | `true` / `{ rows, tooltip, expandable, suffix }` | 父容器必须有确定宽度 |
| `copyable` | 复制按钮，`{ text, tooltips }` | 复制内容可与展示内容不同 |
| `editable` | 行内编辑，`{ editing, onChange }` | 受控编辑态需自己回写 |
| `type` | `secondary` / `success` / `warning` / `danger` | 状态色走 token，不写死 hex |
| `Title` 的 `level` | `1` ~ `5` | 详情区块标题一般用 `5` |
| `Link` 的 `href` / `target` | 外链地址与打开方式 | 外链加 `rel="noopener noreferrer"` |

## 使用规范
1. 具名导入 `import { Typography } from 'antd'`，`Text`、`Paragraph`、`Link` 用属性访问。
2. `ellipsis` 在表格里要同时给列宽与 `ellipsis`，只有 `ellipsis` 而列宽自适应时不会省略。
3. 展开全文用 `expandable="collapsible"` 时要注意会撑高行高，表格内改用手写展开弹层。
4. `copyable={{ text }}` 用于展示脱敏值、复制真实值的场景，避免复制到星号。
5. `Link` 跳外链必须带 `rel="noopener noreferrer"`，且用 `target="_blank"`。
6. 详情页的次要信息统一 `type="secondary"`，不要逐个调灰色，否则深色主题下对不齐。

## 反例
```tsx
// 错误：表格列没设宽度就加 ellipsis，长文本仍会撑开列；复制的是脱敏值
<Typography.Text ellipsis copyable>{masked}</Typography.Text>
```

## 示例
```tsx
import { Table, Typography, type TableProps } from 'antd';

type Doc = { id: string; title: string; summary: string };

export function DocTable({ docs }: { docs: Doc[] }) {
  const columns: TableProps<Doc>['columns'] = [
    { title: '标题', dataIndex: 'title', width: 200 },
    {
      title: '摘要',
      dataIndex: 'summary',
      render: (text: string) => (
        <Typography.Paragraph ellipsis={{ rows: 2, tooltip: text }} style={{ margin: 0 }}>{text}</Typography.Paragraph>
      ),
    },
    {
      title: 'ID',
      dataIndex: 'id',
      width: 160,
      render: (id: string) => <Typography.Text code copyable>{id}</Typography.Text>,
    },
  ];
  return <Table<Doc> rowKey="id" columns={columns} dataSource={docs} />;
}
```
