---
skill: ant-design-react
title: Notification
category: 反馈
names: [Notification]
summary: 屏幕角落的富内容通知，用于异步任务完成、系统告警与带按钮的消息
---

# `Notification`

> 返回目录：[index.md](../index.md)

## 用途
在屏幕角落弹出一张带标题、描述与按钮的通知卡片，例如「导出完成」「系统将于 22:00 维护」。视觉上是右侧滑入的卡片，可停留较久，支持手动关闭。

## 何时使用 / 何时不用
- 用：异步任务完成，可带「下载文件」按钮。
- 用：系统级告警，需要停留较长时间。
- 用：消息内容超过一行，需要标题 + 描述。
- 不用：一次动作的短提示 → 用 `message`。
- 不用：必须用户确认才能继续 → 用 `Modal`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `message` / `description` | 标题与描述 | 标题短、描述写细节 |
| `placement` | `topRight` / `bottomRight` 等 | 默认右上，避免遮挡主要操作 |
| `duration` | 自动关闭秒数 | `0` 表示常驻不自动关 |
| `btn` | 卡片下方的操作按钮 | 只放一个主操作 |
| `key` | 唯一标识 | 同 key 复用同一张通知并可更新 |
| `onClose` | 关闭回调 | 常驻通知必须提供关闭方式 |

## 使用规范
1. 具名导入 `import { notification } from 'antd'`，业务里优先用 `App.useApp().notification` 跟随主题。
2. 默认自动关闭，重要内容设 `duration={0}` 并明确提供关闭按钮，否则会一直挡着页面。
3. 重复事件用 `key` 复用，例如同一任务的进度通知不断更新同一条，而不是刷屏。
4. `btn` 只放一个动作；需要多个操作就改用 `Modal`。
5. `placement` 与页面固定元素（右侧抽屉、悬浮按钮）错开，避免互相遮挡。
6. 页面卸载后仍在弹出的通知会残留在外层，路由切换时用 `destroy()` 清理。

## 反例
```tsx
// 错误：每次进度回调都新开一张通知，2 秒内刷出十几条挡住页面
notify.open({ message: '导出中', description: `${percent}%` });
```

## 示例
```tsx
import { App, Button } from 'antd';

export function ExportButton({ taskId }: { taskId: string }) {
  const { notification } = App.useApp();

  async function handleExport() {
    await fetch(`/api/export/${taskId}`);
    notification.open({
      key: `export-${taskId}`,
      message: '导出完成',
      description: '文件已生成，24 小时内有效。',
      duration: 0,
      btn: <Button size="small" type="primary" href={`/api/export/${taskId}/download`}>下载</Button>,
    });
  }

  return <Button onClick={handleExport}>导出报表</Button>;
}
```
