---
skill: ant-design-react
title: App
category: 通用与布局
names: [App]
summary: 应用级上下文容器，为全局提示提供主题与语言上下文
---

# `App`

> 返回目录：[index.md](../index.md)

## 用途
在应用根部包一层上下文容器，使 `message`、`notification`、`modal` 能读取当前主题、语言与 `ConfigProvider` 配置。视觉上没有额外元素，只提供一份静态方法无法获得的上下文。

## 何时使用 / 何时不用
- 用：项目里需要全局提示（`message` / `notification` / `modal.confirm`）。
- 用：使用了 `ConfigProvider` 定制主题或语言。
- 用：希望提示也跟随深浅色主题切换。
- 不用：根本不使用任何反馈组件 → 不必引入。
- 不用：只想包主题配置 → 直接用 `ConfigProvider`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `App` | 包裹业务树的容器组件 | 必须在 `ConfigProvider` 内层 |
| `App.useApp()` | 返回 `{ message, notification, modal }` | 在子组件内取实例用 |
| `<App message={{ maxCount }} />` | 限制提示数量 | 避免同时弹出十几条 |
| `component` | 自定义渲染的根元素 | 默认渲染 `div`，可设 `false` 不渲染 |
| `App.useApp().message` | 带上下文的提示实例 | 替代静态 `message.xxx` |

## 使用规范
1. 具名导入 `import { App as AntdApp } from 'antd'`，避免与业务里的 `App` 组件重名。
2. `App` 必须放在 `ConfigProvider` 内部，否则拿到的仍是默认主题与语言。
3. 业务组件里用 `App.useApp()` 取 `message`，不要继续用 `import { message } from 'antd'` 的静态方法。
4. 静态方法（`Modal.confirm`）不会读取上下文主题，在深色主题下会闪白，必须换成实例调用。
5. `App` 只在应用根部包一次，重复包裹会出现多层上下文，样式作用范围不可预期。
6. 在非 React 环境（如请求拦截器）里需要提示时，把实例存到模块级变量，由根部组件注入。

## 反例
```tsx
// 错误：App 在 ConfigProvider 外层，提示不走主题；组件内继续用静态 message
<App><ConfigProvider theme={darkTheme}><Page /></ConfigProvider></App>
```

## 示例
```tsx
import { App as AntdApp, Button, ConfigProvider, theme } from 'antd';

function DeleteButton({ onDeleted }: { onDeleted: () => void }) {
  const { modal, message } = AntdApp.useApp();
  return (
    <Button danger onClick={() => modal.confirm({
      title: '确认删除？',
      content: '删除后不可恢复。',
      okButtonProps: { danger: true },
      onOk: async () => { await Promise.resolve(onDeleted()); message.success('已删除'); },
    })}>
      删除
    </Button>
  );
}

export function Root() {
  return (
    <ConfigProvider theme={{ algorithm: theme.darkAlgorithm }}>
      <AntdApp message={{ maxCount: 3 }}><DeleteButton onDeleted={() => undefined} /></AntdApp>
    </ConfigProvider>
  );
}
```
