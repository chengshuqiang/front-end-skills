---
skill: qiankun
title: initGlobalState(state)
category: 全局状态
names: [initGlobalState(state)]
summary: 基座初始化全局状态，返回 on/set/off 三个动作且只应调用一次
---

# `initGlobalState(state)`

> 返回目录：[index.md](../index.md)

## 用途

`initGlobalState` 由基座调用，创建一份跨应用共享的全局状态，并返回一组操作动作（`MicroAppStateActions`）：订阅变更、更新状态、取消订阅。子应用通过 `mount` 收到的 `props` 拿到同一组动作，从而与基座形成单向的轻量数据通道。它只承载基座级数据，不是业务数据总线。

## 何时使用 / 何时不用

- 用：
  - 共享登录用户信息、token、租户、主题、语言等基座级字段。
  - 基座需要通知所有子应用做全局切换（主题切换、语言切换、退出登录）。
  - 子应用需要把少量状态回传给基座（如当前页面标题、面包屑）。
- 不用：
  - 业务数据（列表、表单、详情）走接口或子应用自己的状态库，不要塞进全局状态。
  - 大对象、不可序列化值（DOM、实例、函数集合）不要放进来，广播成本高且容易序列化失败。
  - 高频变化的交互状态（滚动位置、输入中内容）不要放进来。

## 签名与参数

```ts
initGlobalState<T extends Record<string, any>>(state?: T): MicroAppStateActions
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `state` | `object` | 初始状态，浅合并进全局状态池；不传则为空对象 |
| 返回 `onGlobalStateChange` | `(cb, immediate?) => void` | 订阅变更，`immediate` 为真时立即回调一次当前值 |
| 返回 `setGlobalState` | `(state) => boolean` | 浅合并更新并广播；首次更新会补齐初始 state |
| 返回 `offGlobalStateChange` | `() => boolean` | 取消本应用的全部订阅 |

返回 `MicroAppStateActions`；副作用是创建全局状态池，后续 `setGlobalState` 会同步广播给所有已订阅应用。

## 使用规范

1. 只在基座调用一次，并把返回的动作同时用于基座自身订阅与 `props` 下发给子应用。
2. 禁止在子应用里调用 `initGlobalState`，重复初始化会创建互相隔离的状态池，表现为「基座改了子应用收不到」。
3. 初始 state 只放基座级字段，不要把子应用业务字段预埋进来，避免耦合。
4. 初始值要给出完整可用的形态（如 `user: null`、`theme: 'light'`），不要留 `undefined` 让子应用判断分支复杂化。
5. 基座自身也要用返回的 `onGlobalStateChange` 订阅，而不是直接读私有变量，否则基座与子应用看到的状态不一致。
6. 初始 state 里的敏感字段（token）评估是否真的需要跨应用广播，能在子应用内按需取就不要广播。
7. 该动作对象要在基座应用生命周期内存活，不要在组件内重复初始化，避免状态池被替换导致订阅失效。

## 反例

```ts
// 错误：在子应用里再次初始化，形成两个互不相通的状态池
const actions = initGlobalState({ theme: 'dark' }); // 子应用代码
```

```ts
// 错误：在组件内初始化，组件重新渲染后状态池被替换，旧订阅全部失效
function Layout() {
  const actions = initGlobalState({ user: null }); // 每次渲染都会执行
}
```

## 示例

```ts
// 基座 state/global.ts：初始化一次并复用
import { initGlobalState, type MicroAppStateActions } from 'qiankun';

export type GlobalState = {
  user: { id: string; name: string } | null;
  theme: 'light' | 'dark';
  locale: 'zh-CN' | 'en-US';
};

const actions: MicroAppStateActions = initGlobalState<GlobalState>({
  user: null,
  theme: 'light',
  locale: 'zh-CN',
});

// 基座自身也通过订阅感知变化
actions.onGlobalStateChange((state, prev) => {
  if (state.theme !== prev.theme) applyTheme(state.theme);
}, true);

export const globalState = actions;

// 注册时通过 props 下发同一组动作
export const sharedProps = {
  onGlobalStateChange: actions.onGlobalStateChange,
  setGlobalState: actions.setGlobalState,
  offGlobalStateChange: actions.offGlobalStateChange,
};
```
