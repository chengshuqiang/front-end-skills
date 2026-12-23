---
skill: ant-design-react
title: Message
category: 反馈
names: [Message]
summary: 顶部轻量的瞬时反馈，用于保存成功、复制完成等一次动作的结果提示
---

# `Message`

> 返回目录：[index.md](../index.md)

## 用途
动作完成的那一刻给一句短反馈，不打断操作、不占版面，几秒后自动消失。视觉上是顶部居中的一行小卡片，可带图标，也能在 loading 与结果态之间原地切换。

## 何时使用 / 何时不用
- 用：保存、复制、删除等一次动作后的结果确认。
- 用：需要「进行中 → 成功/失败」原地替换的短流程。
- 用：页面内次要提示，无需用户点击确认。
- 不用：需要阅读详情再决定 → 用 `notification` 或 `Alert`。
- 不用：错误必须长期可见 → 用 `Result` 或 `Alert`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `message.success(content)` 等 | `success` / `info` / `warning` / `error` / `loading` | 返回关闭函数 |
| `key` | 复用同一实例的唯一标识 | loading 转结果态必须用 |
| `duration` | 自动关闭秒数，`0` 为常驻 | 默认 3 秒 |
| `App.useApp()` 的 `message` | 上下文实例，继承主题与语言 | 业务组件唯一推荐入口 |
| `message.config({ top, maxCount })` | 全局位置与最大条数 | 整个应用只调用一次 |
| `message.destroy()` | 清空当前全部提示 | 路由切换时可主动调用 |

## 使用规范
1. 用 `const { message } = App.useApp()`；静态 `message.xxx` 会丢失 `ConfigProvider` 的主题与语言，v5 会告警。
2. 异步流程用同一个 `key`：`loading` 起、结果态覆盖，避免堆出两条。
3. 错误提示 `duration` 给 5 秒以上，重要错误同时用 `Alert` 兜底。
4. 连续点击提交会叠提示，先 `destroy(key)` 或用 `maxCount` 限制。
5. 只在事件回调或 effect 中调用，渲染期调用会触发 React 状态更新告警。
6. 文案一句话、不加标题不放按钮；需要引导操作时升级为 `notification`。

## 反例
```tsx
// 错误：静态调用丢失主题；连点三次就叠出三条提示
await save();
message.success('保存成功');
```

## 示例
```tsx
import { App, Button } from 'antd';
import { useState } from 'react';

export function SaveButton({ onSave }: { onSave: () => Promise<void> }) {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    message.loading({ content: '保存中…', key: 'save', duration: 0 });
    try {
      await onSave();
      message.success({ content: '保存成功', key: 'save', duration: 2 });
    } catch {
      message.error({ content: '保存失败，请重试', key: 'save', duration: 5 });
    } finally {
      setLoading(false);
    }
  };

  return <Button type="primary" loading={loading} onClick={handleClick}>保存</Button>;
}
```
