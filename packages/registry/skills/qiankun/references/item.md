---
skill: qiankun
title: 跨应用业务通信
category: 通信与 props
names: [跨应用业务通信]
summary: 基座与子应用、子应用之间该走哪条通信通道，避免编译期耦合与状态污染
---

# `跨应用业务通信`

> 返回目录：[index.md](../index.md)

## 用途

微前端里的应用独立构建、独立部署，通信只能靠运行时约定，不能靠共享模块。这一条目规定「什么数据走哪条通道」：基座级共享走全局状态，一次性能力靠 `props` 传函数，业务数据走后端接口，跨应用通知走基座提供的发布订阅。通道选错，就会演变成子应用互相 import、全局状态膨胀、事件满天飞。

## 何时使用 / 何时不用

- 用：
  - 需要在设计阶段确定登录信息、主题、语言、租户等基座级数据如何下发。
  - 子应用需要调用基座能力（跳转、取 token、刷新布局）时。
  - 子应用 A 的操作要让子应用 B 感知（订单变更后刷新报表）。
- 不用：
  - 同一次请求就能拿到的业务数据（列表、详情）直接走接口，不要中转。
  - 组件级复用（按钮、表格封装）用 npm 包或组件库，不要用通信机制传组件。

## 签名与参数

```ts
// 四条通道的示意形态，均由基座定义并下发
type Channel =
  | { kind: 'globalState'; actions: MicroAppStateActions }                        // initGlobalState
  | { kind: 'props'; api: { getToken(): string; navigate(url: string): void } }   // 注册项 props
  | { kind: 'http'; call<T>(path: string, body?: unknown): Promise<T> }           // 后端接口
  | { kind: 'event'; emit(name: string, payload?: unknown): void }                // 基座发布订阅
```

| 通道 | 类型 | 说明与默认值 |
| --- | --- | --- |
| 全局状态 | `MicroAppStateActions` | 由基座 `initGlobalState` 创建，只放基座级、低频、可序列化字段 |
| `props` 函数 | `(...args) => ...` | 注册或手动挂载时传入，用于取 token、跳转等一次性能力 |
| 业务接口 | `Promise` | 业务数据的唯一来源，按接口权限校验，不经基座中转 |
| 事件 | `emit` / `on` | 只做「通知」，不承载数据主体，订阅方必须在 `unmount` 取消 |

通信本身无返回值语义；副作用是触发订阅方回调，且回调同步执行，串行影响所有订阅者。

## 使用规范

1. 用户、token、主题、语言、租户放全局状态；列表、表单、详情走接口，禁止把业务数据塞进全局状态。
2. 跨应用只传能力不传值：token 用 `getToken()` 每次取，不要传一次性的字符串快照。
3. 子应用之间禁止直接 import 对方的组件、store、工具函数，形成编译期耦合后就无法独立部署。
4. 子应用 A 通知子应用 B 时由基座中转（统一发事件或改全局状态），A 不感知 B 是否存在。
5. 事件名加业务前缀（`order:updated`），订阅必须在 `unmount` 里取消，否则重复进入会累积回调。
6. 事件负载只放可序列化的小数据（id、状态），不要传 DOM、实例、大数组。
7. 通信失败要有兜底：接口失败、事件无人监听都不能让页面卡死。

## 反例

```ts
// 错误：子应用直接 import 另一个子应用的模块，构建期强耦合
import { formatOrder } from '../../order-app/src/utils/format';
```

```ts
// 错误：把整个列表塞进全局状态，每次变更全量广播给所有应用
actions.setGlobalState({ orderList: await fetchOrders() });
```

## 示例

```ts
// 基座 shared/channel.ts：唯一的下发入口，子应用只与基座对话
import { initGlobalState } from 'qiankun';
const actions = initGlobalState({ user: null, theme: 'light' });
const listeners = new Map<string, Set<(payload?: unknown) => void>>();

export const channel = {
  // 基座级数据：单向广播，低频字段
  onGlobalStateChange: actions.onGlobalStateChange,
  setGlobalState: actions.setGlobalState,
  offGlobalStateChange: actions.offGlobalStateChange,
  // 一次性能力：子应用每次调用都取最新值
  getToken: () => localStorage.getItem('token') ?? '',
  // 跨应用通知：由基座中转，A 不感知 B
  emit: (name: string, payload?: unknown) => listeners.get(name)?.forEach((fn) => fn(payload)),
  on: (name: string, fn: (payload?: unknown) => void) => {
    const set = listeners.get(name) ?? new Set();
    set.add(fn);
    listeners.set(name, set);
    return () => set.delete(fn); // 取消函数，供子应用 unmount 调用
  },
};
```
