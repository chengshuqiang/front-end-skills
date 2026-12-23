---
skill: ant-design-react
title: Typography
category: 通用与布局
names: [Typography, Typography.Title, Typography.Text, Typography.Paragraph, Typography.Link]
summary: 全站文本排版规范入口，统一标题正文层级并内置省略复制与编辑能力
---

# `Typography`

> 返回目录：[index.md](../index.md)

## 用途
统一页面中的标题、正文、辅助文案的层级与字号，替代裸写的 `h1`/`p`/`span`。视觉上由 `Title`、`Text`、`Paragraph`、`Link` 组成一套语义化排版体系，并内置省略、复制、编辑。

## 何时使用 / 何时不用
- 用：需要标题层级（`level={1..5}`）与正文段落。
- 用：需要长文本单行/多行省略（`ellipsis`）。
- 用：需要「复制」按钮（`copyable`）或行内编辑（`editable`）。
- 不用：纯图标或数字展示 → 用对应展示组件。
- 不用：需要富文本编辑器 → 用专门的编辑器组件。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `Title` 的 `level` | `1` ~ `5` | 每页只应有一个 `1` 级标题 |
| `Text` 的 `type` | `secondary` / `success` / `warning` / `danger` | 语义色由 token 派生，深色主题自动适配 |
| `Text` 的 `strong` / `delete` / `code` / `mark` | 行内强调样式 | 一行内不要叠加三种以上强调 |
| `ellipsis` | `true` 或 `{ rows, tooltip, expandable }` | 需要容器有确定宽度才生效 |
| `copyable` | 显示复制按钮 | 可配 `{ text, tooltips }` 复制与展示不同内容 |
| `editable` | 行内编辑 | 受控时要配 `onChange` 回写业务状态 |

## 使用规范
1. 具名导入 `import { Typography } from 'antd'`，子组件用 `Typography.Title` 属性访问。
2. 不要用 `Typography` 组件手改 `fontSize`，用 `level` 与 `type`，否则会破坏整体字号阶梯。
3. `ellipsis` 依赖父容器宽度：在 flex 布局里给文本外层加 `minWidth: 0`，否则永不省略。
4. `copyable` 与 `editable` 都要给可访问文案（`tooltips`），纯图标按钮需要说明。
5. `editable` 修改后必须落库并处理失败回滚，回滚时把值设回原文本。
6. 表格单元内的长文本用 `ellipsis={{ tooltip: text }}`，比手写 `Tooltip` 更省事。

## 反例
```tsx
// 错误：flex 子项没设 minWidth: 0，省略号永不出现；标题用内联 fontSize 覆盖层级
<div style={{ display: 'flex' }}><Typography.Text ellipsis>{longText}</Typography.Text></div>
```

## 示例
```tsx
import { Space, Typography } from 'antd';

export function ApiKeyBlock({ apiKey, onUpdate }: { apiKey: string; onUpdate: (v: string) => void }) {
  const masked = `${apiKey.slice(0, 4)}****${apiKey.slice(-4)}`;
  return (
    <Space direction="vertical" style={{ maxWidth: 420 }}>
      <Typography.Title level={4} style={{ margin: 0 }}>访问密钥</Typography.Title>
      <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
        密钥仅展示一次，请妥善保存。
      </Typography.Paragraph>
      <Typography.Text code copyable={{ text: apiKey }} ellipsis={{ tooltip: masked }}>
        {masked}
      </Typography.Text>
      <Typography.Text editable={{ onChange: onUpdate }}>{apiKey}</Typography.Text>
    </Space>
  );
}
```
