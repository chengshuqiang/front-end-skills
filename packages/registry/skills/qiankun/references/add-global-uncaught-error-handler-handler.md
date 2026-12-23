---
skill: qiankun
title: addGlobalUncaughtErrorHandler(handler)
category: 异常与工具 API
names: [addGlobalUncaughtErrorHandler(handler)]
summary: 注册全局异常兜底，子应用加载失败或执行报错时给用户可见提示
---

# `addGlobalUncaughtErrorHandler(handler)`

> 返回目录：[index.md](../index.md)

## 用途

`addGlobalUncaughtErrorHandler` 在基座注册一个兜底处理器，接收 qiankun 捕获的子应用加载失败、脚本执行异常等错误。它解决的是「子应用挂了但用户只看到空白页」这一体验缺口：错误不会自动冒泡到业务代码里，只有接住这个钩子才能给用户提示与重试入口。

> 版本提示：该导出属于 2.x。v3 改为 `addErrorHandler` / `removeErrorHandler`，并新增 `QiankunError`（读取稳定错误码）与 `LoadAppTimeoutError`（加载超时）；升级时按版本替换，处理器职责与下文的兜底原则保持一致。

## 何时使用 / 何时不用

- 用：
  - 任何接入 qiankun 的基座都应该注册一次，属于接入必做项。
  - 需要在错误时展示用户可见提示并提供「重新加载」按钮。
  - 需要把子应用异常统一上报到监控（带应用名、入口地址）。
- 不用：
  - 不要用它处理业务代码里的普通接口错误，那属于子应用自己的错误处理与请求拦截。
  - 不要用它替代子应用的错误边界（React ErrorBoundary / Vue `errorHandler`），两者层级不同。
  - 不要在子应用里注册，异常兜底的归属方是基座。

## 签名与参数

```ts
addGlobalUncaughtErrorHandler(handler: (event: string | Event) => void): void
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `handler` | `(event: string \| Event) => void` | 必填，qiankun 层错误时为描述字符串，运行时错误时为 `ErrorEvent` |
| 注册次数 | — | 可注册多个，按注册顺序依次执行 |
| 返回值 | — | 无返回值（`void`） |
| 移除方式 | — | 用 `removeGlobalUncaughtErrorHandler` 传入同一函数引用 |

副作用是订阅 qiankun 的错误通道；处理器本身不应抛错，否则会中断其余处理器的执行。

## 使用规范

1. 在基座入口注册一次，位置放在 `registerMicroApps` 与 `start` 附近，保证早期错误也能被接住。
2. 处理器内必须有用户可见反馈（提示条、错误页、重试按钮），只 `console.error` 等于没有兜底。
3. 重试要防抖并加冷却（如 10 秒内只允许一次），避免用户连点导致反复加载子应用。
4. 上报时带上可定位的信息：应用名（能从事件中关联时）、当前路径、错误摘要；不要上报整段 HTML。
5. 处理器必须自己 try/catch，内部逻辑失败不能影响其它处理器。
6. 需要在基座卸载、HMR 或单测之间反复挂载时，用 `removeGlobalUncaughtErrorHandler` 成对移除，避免重复提示。
7. 加载失败往往伴随 `entry` 不可达或 CORS 问题，提示文案要引导用户刷新，而不是只显示技术栈信息。

## 反例

```ts
// 错误：只打日志，用户面对白屏毫无反馈
addGlobalUncaughtErrorHandler((event) => console.error(event));
```

```ts
// 错误：重试没有任何防抖，用户连点会并发加载同一子应用
addGlobalUncaughtErrorHandler(() => location.reload());
```

## 示例

```ts
// 基座：用户可见提示 + 冷却重试 + 监控上报
import { addGlobalUncaughtErrorHandler, registerMicroApps, start } from 'qiankun';

let lastReloadAt = 0;

function onMicroAppError(event: string | Event) {
  try {
    const message = typeof event === 'string' ? event : (event as ErrorEvent).message;
    track('micro_app_error', { message, path: location.pathname });
    showErrorBar({
      text: '子应用加载失败，请重试',
      onRetry: () => {
        // 冷却 10 秒，避免连点造成并发加载
        if (Date.now() - lastReloadAt < 10_000) return;
        lastReloadAt = Date.now();
        location.reload();
      },
    });
  } catch (e) {
    console.error('[qiankun] 错误处理自身失败', e);
  }
}

addGlobalUncaughtErrorHandler(onMicroAppError);
registerMicroApps([/* ... */]);
start();
```
