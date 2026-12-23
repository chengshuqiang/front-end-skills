---
skill: qiankun
title: beforeUnmount
category: 生命周期钩子
names: [beforeUnmount]
summary: 子应用卸载前触发，用于保存页面状态与清理基座侧针对该应用的副作用
---

# `beforeUnmount`

> 返回目录：[index.md](../index.md)

## 用途

`beforeUnmount` 在子应用 `unmount` 生命周期被调用之前触发，此时子应用 DOM 仍在、状态仍可读取。它用于在离开前保存子应用页面状态（滚动位置、筛选条件、表单草稿），以及清理基座侧挂在该应用上的副作用（全局事件、定时器、容器上的监听）。

## 何时使用 / 何时不用

- 用：
  - 需要在下次进入时恢复子应用页面状态（列表页筛选、详情页滚动位置）。
  - 基座在挂载期间给 `window`、`document` 或容器加过监听，需要在卸载前撤掉。
  - 需要上报「离开模块」埋点，且要能读到子应用仍在时的信息。
- 不用：
  - 不要用它在释放子应用内部资源（定时器、图表实例、状态订阅），那属于子应用自己的 `unmount`。
  - 不要在这里做异步阻塞操作，卸载流程会等待其返回，容易让路由切换卡住。
  - 不要用它代替 `offGlobalStateChange`，状态订阅要在子应用 `unmount` 中按约定取消。

## 签名与参数

```ts
beforeUnmount: Array<(app: RegistrableApp) => unknown>
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `lifeCycles.beforeUnmount` | `Array<(app) => unknown>` | 以数组传入，按顺序执行 |
| `app` | `RegistrableApp` | 当前应用的注册信息，可据 `name` 区分应用 |
| 返回值 | `unknown` | 建议同步；返回 Promise 时 qiankun 会等待其 resolve |
| 触发时机 | — | 每次卸载前触发，包括切路由、手动 `unmount` |

无返回值语义；副作用是推迟子应用 `unmount` 的执行时点，返回 Promise 时等待完成才继续。

## 使用规范

1. 只在基座侧注册；子应用无法感知该钩子，跨应用状态保存需通过全局状态或接口。
2. 保存状态用 `app.name` 作为 key，禁止只存一份导致多子应用互相覆盖。
3. 回调必须同步、轻量；`localStorage` 写入用 try/catch 包裹，隐私模式下写入会抛错并中断卸载流程。
4. 清理基座侧监听时要与挂载时的注册一一对应，成对使用 `addEventListener` / `removeEventListener`。
5. 不要在这里直接清空容器节点，容器由 qiankun 在 `afterUnmount` 之后处理，提前清空会让子应用 `unmount` 拿到已消失的 DOM。
6. 卸载可能不触发（如整页刷新、浏览器关闭），关键状态要在运行期落盘，不能只依赖此钩子。
7. 需要区分「切路由卸载」与「整页离开」时，不要在钩子里假设一定能再回来恢复。

## 反例

```ts
// 错误：在 beforeUnmount 里清空容器，子应用 unmount 时 DOM 已被移除
beforeUnmount: [() => { document.querySelector('#subapp-container')!.innerHTML = ''; }],
```

```ts
// 错误：在这里 await 保存接口，路由切换被卡在旧页面
beforeUnmount: [async (app) => { await saveDraft(app.name); }],
```

## 示例

```ts
// 基座：离开前保存关键状态并撤掉基座侧监听
import { registerMicroApps, start } from 'qiankun';

const onVisibilityChange = () => track('page_visibility', { state: document.visibilityState });

registerMicroApps(
  [{ name: 'order', entry: '//cdn.example.com/order/', container: '#subapp-container', activeRule: '/order' }],
  {
    beforeMount: [() => document.addEventListener('visibilitychange', onVisibilityChange)],
    beforeUnmount: [
      (app) => {
        // 保存滚动位置，按应用名隔离
        try {
          sessionStorage.setItem(`scroll:${app.name}`, String(window.scrollY));
        } catch {
          // 隐私模式写入失败时不影响卸载
        }
        track('micro_app_leave', { name: app.name });
      },
      () => document.removeEventListener('visibilitychange', onVisibilityChange),
    ],
  }
);

start();
```
