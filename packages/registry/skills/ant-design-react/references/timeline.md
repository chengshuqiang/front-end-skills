---
skill: ant-design-react
title: Timeline
category: 数据展示
names: [Timeline]
summary: 时间轴组件，按时间顺序陈列操作日志、审批流转与版本变更记录
---

# `Timeline`

> 返回目录：[index.md](../index.md)

## 用途
按时间顺序陈列一串事件，例如操作日志、审批流转、版本历史。视觉上是左侧竖线与节点圆点，右侧是时间与事件描述，可自定义节点颜色与图标。

## 何时使用 / 何时不用
- 用：事件有明确先后顺序，需要体现「流程走到哪」。
- 用：操作审计、审批记录需要留痕展示。
- 用：版本发布历史按时间倒序陈列。
- 不用：需要展示当前进度与待办步骤 → 用 `Steps`。
- 不用：条目之间无时间关系 → 用 `List`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | `{ key, color, dot, label, children }[]` | v5.2+ 推荐，替代子组件写法 |
| `color` | `blue` / `red` / `green` / `gray` | 用语义色区分成功/失败/普通 |
| `dot` | 自定义节点图标 | 传图标后 `color` 失效 |
| `label` | 左侧时间文案 | 搭配 `mode="left"` 生效 |
| `mode` | `left` / `right` / `alternate` | 窄屏下不要用 `alternate` |
| `pending` | 末尾的待办节点 | 传文案即可，表示「进行中」 |

## 使用规范
1. 具名导入 `import { Timeline } from 'antd'`，优先用 `items` 数据驱动，每项带 `key`。
2. 顺序按业务决定：日志类通常倒序（最新在上），流程类正序，团队内要统一。
3. `color` 表达语义（成功绿、失败红），不要用颜色区分不同用户。
4. 单条文案控制在两行内，长文本用 `Typography.Paragraph` 的 `ellipsis` 折叠。
5. 日志可能有上百条，配分页或「加载更多」，不要一次全渲染。
6. 进行中的流程用 `pending` 或灰色节点，避免让用户误以为已结束。

## 反例
```tsx
// 错误：items 缺 key 导致重排错乱；日志按正序展示，错误地让最旧记录排在最上方
<Timeline items={logs.map((l) => ({ children: l.text }))} />
```

## 示例
```tsx
import { Timeline, Typography } from 'antd';

type Log = { id: string; at: string; text: string; ok: boolean };

export function AuditTrail({ logs, running }: { logs: Log[]; running: boolean }) {
  return (
    <Timeline
      pending={running ? '处理中…' : undefined}
      items={logs.map((log) => ({
        key: log.id,
        color: log.ok ? 'green' : 'red',
        label: log.at,
        children: <Typography.Text ellipsis={{ tooltip: log.text }}>{log.text}</Typography.Text>,
      }))}
    />
  );
}
```
