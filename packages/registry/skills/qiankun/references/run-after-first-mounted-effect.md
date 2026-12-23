---
skill: qiankun
title: runAfterFirstMounted(effect)
category: 异常与工具 API
names: [runAfterFirstMounted(effect)]
summary: 首个（或任一适配的）子应用挂载后执行一次基座级初始化，例如预取下一应用
---

# `runAfterFirstMounted(effect)`

> 返回目录：[index.md](../index.md)

## 用途

`runAfterFirstMounted` 注册一个回调，在基座完成「首次子应用挂载」后执行一次。它把基座级初始化动作（首屏埋点、预取下一个应用的资源、启动非关键轮询）从入口文件里挪到「页面真正有内容之后」，避免这些工作阻塞首屏。

## 何时使用 / 何时不用

- 用：
  - 首屏埋点上报（需要等子应用真正渲染完成的时间点）。
  - 首个应用挂载后再预取下一个高频应用，避免抢首屏带宽。
  - 首屏后启动非关键任务：心跳、未读数轮询、引导弹窗。
- 不用：
  - 不要用它做每次挂载都要跑的逻辑，它只保证「首次」语义，再次进入不会触发。
  - 不要在回调里做阻塞渲染的重活，它仍然在主线程上执行。
  - 不要用它替代 `afterMount`，需要按应用区分处理时用 `afterMount`。

## 签名与参数

```ts
runAfterFirstMounted(effect: () => void): void
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `effect` | `() => void` | 必填，无入参，不区分是哪个应用先挂载 |
| 执行次数 | — | 首次挂载后执行一次，之后的挂载不再触发 |
| 注册时机 | — | 需在首次挂载发生之前注册，否则不会执行 |
| 返回值 | — | 无返回值（`void`），也没有取消注册的官方 API |

副作用是向 qiankun 的内部事件订阅一次；若首个应用因错误始终未能挂载，回调也不会执行。

## 使用规范

1. 在 `start` 前后、首次挂载之前的同步代码里注册，放在异步回调里容易错过时机。
2. 语义是「首次」，内部逻辑必须幂等且不依赖具体应用身份；需要按应用处理请用 `afterMount`。
3. 回调里不要做阻塞渲染的重活，重活要拆到 `requestIdleCallback` 或 `setTimeout` 中。
4. 首个应用加载失败时该回调不会执行，关键逻辑不能只挂在这里，要有失败兜底路径。
5. 不要在回调里调用 `start` 或 `registerMicroApps`，会造成重复初始化。
6. 预取类动作在这里执行时要再判断网络状态（`navigator.connection.saveData`），避免移动端耗流量。
7. 该 API 没有官方取消注册方法，因此回调内容要一次写好，不要依赖运行时替换。

## 反例

```ts
// 错误：放在异步分支里注册，首个应用可能已经挂载，回调永远不执行
fetchConfig().then(() => {
  runAfterFirstMounted(() => initGuide());
});
```

```ts
// 错误：把「每次进入都要跑」的逻辑挂这里，第二次进入不再触发
runAfterFirstMounted(() => refreshUnreadCount());
```

## 示例

```ts
// 基座：首屏就绪后再做埋点与预取
import { prefetchApps, registerMicroApps, runAfterFirstMounted, start } from 'qiankun';

const isProd = import.meta.env.PROD;
const entries = {
  order: isProd ? '//cdn.example.com/order/' : '//localhost:8081',
  report: isProd ? '//cdn.example.com/report/' : '//localhost:8082',
};

registerMicroApps([
  { name: 'order', entry: entries.order, container: '#subapp-container', activeRule: '/order' },
  { name: 'report', entry: entries.report, container: '#subapp-container', activeRule: '/report' },
]);

// 必须在首次挂载之前注册
runAfterFirstMounted(() => {
  track('micro_app_first_mounted', { path: location.pathname });

  // 首屏已就绪，空闲时再预取下一个高频应用
  requestIdleCallback?.(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    prefetchApps([{ name: 'report', entry: entries.report }]);
  });
});

start();
```
