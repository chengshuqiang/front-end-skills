---
skill: ant-design-x-markdown
title: components.table
category: components 标签映射
names: [components.table]
summary: 宽表格外包横向滚动容器，保留原生表格语义与半截行容错
---

# `components.table`

> 返回目录：[index.md](../index.md)

## 用途

表格在对话气泡里宽度几乎总会超限，直接渲染会把整列消息撑开。映射 `table` 后在外层加一个横向滚动容器，内部保留原生 `<table>` 语义；流式中表格行还没写完时，结构稳定性交给 `streaming`，组件本身不要做任何截断。

## 何时使用 / 何时不用

**用**
- 回答里会出现 Markdown 表格。
- 表格列数多、需要横向滚动。
- 需要给表格加边框、斑马纹、吸顶表头。

**不用**
- 数据量大且需要排序、筛选、分页：用业务 `Table` 组件，先解析数据再渲染。
- 只是两列对照：用列表或描述列表语义更轻。
- 需要可编辑单元格：超出 Markdown 渲染范围。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| `components.table` | 映射键 `table` 的组件 | 覆盖后所有表格都走这里 |
| `children` | 已解析好的 `thead` / `tbody` | 直接透传，不要手动重组 |
| 滚动容器 | 外层 `overflow-x: auto` | 同时给 `max-width: 100%` |
| 可访问性 | `role="region"` + `aria-label` + `tabIndex` | 键盘用户才能访问右侧列 |
| 列宽策略 | `table-layout: auto` | `fixed` 会让流式追加时列宽跳变 |
| 其余透传属性 | 以安装版本为准 | 未知属性原样透传 |

## 使用规范

1. 外层只加横向滚动与最小宽度，内部保留 `<table>` 及 `thead` / `tbody` / `th`，不要用 `div` 加重排重写整张表。
2. 不要自己截断半截表格：流式中末行可能缺少收尾的 `|`，交给 `streaming` 保证结构，手动补齐反而会在收尾时错列。
3. 列宽用 `table-layout: auto` 并给 `th` 建议宽度，`fixed` 会让流式追加单元格时列宽反复跳动。
4. 滚动容器要能键盘聚焦（`tabIndex={0}`）并提供 `aria-label`，否则键盘用户看不到被裁掉的列。
5. 表头要做吸顶时必须 sticky 在滚动容器内部，挂到气泡上会吸到气泡顶部并遮挡正文。
6. 表格内的行内代码与链接沿用 `code` / `a` 映射，不要在单元格里重新实现。

## 反例

```tsx
// 错误：用 div 重写表格，丢弃语义，也没有横向滚动
components={{ table: ({ children }) => <div className="grid">{children}</div> }}
```

## 示例

```tsx
import { memo } from 'react';

// 宽表格横向滚动，内部保留原生 table 语义
export const ScrollTable = memo(function ScrollTable({
  children,
}: {
  children?: React.ReactNode;
}) {
  return (
    <div
      className="md-table"
      role="region"
      aria-label="数据表格，可横向滚动"
      tabIndex={0}
      style={{ overflowX: 'auto', maxWidth: '100%', margin: '12px 0' }}
    >
      <table style={{ borderCollapse: 'collapse', minWidth: 480 }}>{children}</table>
    </div>
  );
});
```
