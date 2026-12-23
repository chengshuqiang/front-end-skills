---
skill: ant-design-react
title: message.useMessage() / notification.useNotification() / Modal.useModal()
category: hooks / 实例 API / 图标
names: [message.useMessage(), notification.useNotification(), Modal.useModal()]
summary: 无 App 容器时获取带上下文的反馈实例与 contextHolder
---

# `message.useMessage()` / `notification.useNotification()` / `Modal.useModal()`

> 返回目录：[index.md](../index.md)

## 用途
在不想使用 `App` 包裹时，通过 hook 拿到带上下文的反馈实例。每个 hook 返回「API 对象 + 必须渲染的 contextHolder」，由 contextHolder 承接主题与语言。

## 何时使用 / 何时不用
- 用：项目结构不便在根部加 `App`，但需要提示跟随主题。
- 用：提示只在某个局部区域生效（局部 `contextHolder`）。
- 用：需要多个独立的通知栈（不同容器各自一份）。
- 不用：项目已用 `App` → 直接用 `App.useApp()`。
- 不用：需要跨模块调用（拦截器）→ 用 `App.useApp()` 注入实例。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `message.useMessage()` | 返回 `[api, contextHolder]` | `contextHolder` 必须渲染 |
| `notification.useNotification()` | 返回 `[api, contextHolder]` | 同上，常放在页面根节点 |
| `Modal.useModal()` | 返回 `[modal, contextHolder]` | 用于 `modal.confirm` 跟随主题 |
| `api.success/content` | 调用提示 | 未渲染 `contextHolder` 时调用无效 |
| `api.config({ maxCount })` | 局部配置 | 也可通过 `ConfigProvider` 统一 |

## 使用规范
1. 具名导入 `import { message, notification, Modal } from 'antd'`，注意 `Modal` 首字母大写。
2. `contextHolder` 必须渲染在组件树中，否则提示不出现且不会报错，是最常见的坑。
3. `contextHolder` 渲染位置决定样式作用域，放在页面根节点即可；放在列表项里会渲染多份。
4. 不要同时用静态 `message.success` 和 hook 实例，两套实例会让提示分别出现在不同层级并丢失主题。
5. `Modal.useModal()` 的实例用于 `confirm`，仍然要在 `onOk` 里返回 Promise 才能自动 loading。
6. 组件卸载前不销毁的提示会残留在页面上，路由切换时用 `api.destroy()` 清理。

## 反例
```tsx
// 错误：取了 contextHolder 却没有渲染，所有 message 调用都静默失效
const [api] = message.useMessage();
return <Button onClick={() => api.success('ok')}>保存</Button>;
```

## 示例
```tsx
import { Button, Modal, message } from 'antd';

export function LocalFeedback({ onDelete }: { onDelete: () => Promise<void> }) {
  const [api, messageHolder] = message.useMessage();
  const [modal, modalHolder] = Modal.useModal();

  return (
    <div>
      {messageHolder}
      {modalHolder}
      <Button danger onClick={() => modal.confirm({
        title: '确认删除？',
        onOk: async () => {
          await onDelete();
          api.success('已删除');
        },
      })}>
        删除
      </Button>
    </div>
  );
}
```
