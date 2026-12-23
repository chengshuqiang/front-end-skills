---
skill: qiankun
title: removeGlobalUncaughtErrorHandler(handler)
category: 异常与工具 API
names: [removeGlobalUncaughtErrorHandler(handler)]
summary: 移除已注册的全局异常处理器，必须传入同一个函数引用才能生效
---

# `removeGlobalUncaughtErrorHandler(handler)`

> 返回目录：[index.md](../index.md)

## 用途

`removeGlobalUncaughtErrorHandler` 移除先前用 `addGlobalUncaughtErrorHandler` 注册的处理器。它主要解决基座重复挂载场景（HMR、微前端嵌套、单测、SPA 内二次初始化）里处理器不断累积的问题：不清除会出现一次错误弹出多个提示，甚至多次触发重试。

## 何时使用 / 何时不用

- 用：
  - 基座支持热更新，模块重新执行前先移除旧处理器。
  - 基座被更大系统二次挂载、卸载时成对清理。
  - 单测或本地调试需要隔离用例之间的处理器时。
  - 需要在特定条件下临时关闭错误提示（如灰度期只上报不弹窗）。
- 不用：
  - 不要在没有对应 `add` 的情况下调用，虽然通常无害，但说明代码结构存在重复初始化问题。
  - 不要用它处理业务错误，业务错误应走子应用自身错误捕获。
  - 不要指望传入新写的等价函数也能移除，引用不同即无效。

## 签名与参数

```ts
removeGlobalUncaughtErrorHandler(handler: (event: string | Event) => void): void
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `handler` | `(event) => void` | 必填，必须是注册时的同一个函数引用 |
| 匿名函数 | — | 匿名箭头函数无法移除，因为引用不可复用 |
| 返回值 | — | 无返回值（`void`） |
| 未注册时调用 | — | 无效果，不会抛错 |

副作用是取消该处理器的错误订阅；若同一函数被注册多次，移除行为以安装版本实现为准，建议不要重复注册同一函数。

## 使用规范

1. 处理器必须提升为具名函数或模块级常量，禁止在 `add` 处直接写匿名箭头函数。
2. 与 `add` 严格成对：在基座初始化中注册，在基座卸载 / 模块销毁 / HMR 清理中移除。
3. 放在 `import.meta.hot.dispose`（或框架等价的生命周期）里，保证热更新不叠加处理器。
4. 移除后若仍需兜底，要重新 `add`，不要假设移除后自动恢复。
5. 同一处理器只注册一次，多次注册会让移除行为变得不可预测。
6. 清理顺序：先移除错误处理器，再销毁子应用实例，避免销毁过程中产生的错误触发已准备废弃的提示。
7. 排查「弹了多个相同提示」时，先检查是否有重复 `add` 而缺少 `remove`。

## 反例

```ts
// 错误：匿名函数无法移除，热更新后处理器不断累积
addGlobalUncaughtErrorHandler((event) => showErrorBar(String(event)));
```

```ts
// 错误：移除时重新写了一个等价函数，引用不同，移除无效
removeGlobalUncaughtErrorHandler((event) => showErrorBar(String(event)));
```

## 示例

```ts
// 基座：具名处理器 + 成对注册与移除，兼容热更新
import { addGlobalUncaughtErrorHandler, removeGlobalUncaughtErrorHandler } from 'qiankun';

function onMicroAppError(event: string | Event) {
  const message = typeof event === 'string' ? event : (event as ErrorEvent).message;
  track('micro_app_error', { message, path: location.pathname });
  showErrorBar({ text: '子应用加载失败，请重试', onRetry: () => location.reload() });
}

export function setupErrorBoundary() {
  addGlobalUncaughtErrorHandler(onMicroAppError);
  return () => {
    // 返回清理函数，交给调用方在卸载时执行
    removeGlobalUncaughtErrorHandler(onMicroAppError);
  };
}

// HMR 场景：模块销毁前移除，避免处理器累积
if (import.meta.hot) {
  import.meta.hot.dispose(() => removeGlobalUncaughtErrorHandler(onMicroAppError));
}
```
