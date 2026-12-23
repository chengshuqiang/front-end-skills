---
skill: ant-design-react
title: App.useApp()
category: hooks / 实例 API / 图标
names: [App.useApp()]
summary: 在组件内获取跟随主题与语言的提示、通知与确认框实例
---

# `App.useApp()`

> 返回目录：[index.md](../index.md)

## 用途
在任意业务组件里拿到 `message`、`notification`、`modal` 的实例，这些实例会读取当前 `ConfigProvider` 的主题与语言。视觉上不渲染内容，只返回三个可调用的 API 对象。

## 何时使用 / 何时不用
- 用：组件内需要弹提示或确认框，且项目支持深色主题。
- 用：需要用 `modal.confirm` 而静态方法不跟随主题。
- 用：封装通用的请求错误处理 hook。
- 不用：项目根本没包 `App` → 需先加 `App`，否则 hook 返回的实例是空实现。
- 不用：非 React 环境（拦截器）→ 需把实例存到模块级变量。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `App.useApp()` | 返回 `{ message, notification, modal }` | 必须在 `<App>` 子树内调用 |
| `message.success(content)` | 轻提示 | 跟随主题，静态方法不跟随 |
| `notification.open({ message, description })` | 富通知 | 需要手动 `destroy` 或设 `duration` |
| `modal.confirm({ title, onOk })` | 确认框 | `onOk` 返回 Promise 时自动 loading |
| `modal.info/destroy` | 信息框与关闭 | 批量关闭用 `destroy` 或 `destroyAll` |

## 使用规范
1. 具名导入 `import { App } from 'antd'`，组件内 `const { message } = App.useApp()`。
2. 只能在 `<App>` 子树里用；根部没用 `App` 时这里的实例是空实现，调用后毫无反应且不报错。
3. 不要在模块顶层或组件外调用 `App.useApp()`，hook 只能在函数组件与自定义 hook 内执行。
4. `modal.confirm` 的 `onOk` 返回 Promise 会自动展示确认按钮 loading，不要自己再管状态。
5. 请求拦截器等非 React 场景把实例赋给模块变量（在根部组件里 set），避免静态方法丢主题。
6. `message` 在页面切换后可能立刻消失，跨页面提示用 `notification` 或延长 `duration`。

## 反例
```tsx
// 错误：组件外调用 hook；根部没有 App 却指望 message 生效
const { message } = App.useApp();
export function save() { message.success('ok'); }
```

## 示例
```tsx
import { App, Button } from 'antd';
import { useState } from 'react';

export function useSaveAction() {
  const { message, modal } = App.useApp();
  return function confirmSave(run: () => Promise<void>) {
    modal.confirm({
      title: '确认保存？',
      content: '保存后将立即生效。',
      onOk: async () => { await run(); message.success('保存成功'); },
    });
  };
}
export function SaveButton({ onSave }: { onSave: () => Promise<void> }) {
  const confirmSave = useSaveAction();
  const [loading, setLoading] = useState(false);
  return (
    <Button type="primary" loading={loading}
      onClick={async () => { setLoading(true); await confirmSave(onSave); setLoading(false); }}>
      保存
    </Button>
  );
}
```
