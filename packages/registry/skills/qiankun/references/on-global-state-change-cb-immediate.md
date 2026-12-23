---
skill: qiankun
title: onGlobalStateChange(cb, immediate?)
category: 全局状态
names: [onGlobalStateChange(cb, immediate?)]
summary: 订阅全局状态变更，immediate 为真时立即用当前值回调一次
---

# `onGlobalStateChange(cb, immediate?)`

> 返回目录：[index.md](../index.md)

## 用途

`onGlobalStateChange` 订阅全局状态的变更。基座通过 `initGlobalState` 得到该动作后可自行订阅，也把它放进 `props` 传给子应用，使子应用在 `mount` 时能收到基座级数据。`immediate` 决定订阅瞬间是否立刻用当前状态回调一次，这直接影响子应用首次渲染能否拿到登录用户。

## 何时使用 / 何时不用

- 用：
  - 子应用 `mount` 时订阅基座级状态，`immediate: true` 保证首屏就能拿到当前值。
  - 基座自身需要响应状态变化（如切换主题后刷新布局）时订阅一次。
  - 需要区分前后值做条件处理时（`state.theme !== prev.theme`）。
- 不用：
  - 一次性读取当前值不需要长期订阅，用 `props` 传函数取值更轻。
  - 高频状态不要把订阅当作渲染驱动，改用子应用内部状态。
  - 不要用多个订阅处理同一件事，容易叠加回调造成重复执行。

## 签名与参数

```ts
onGlobalStateChange(
  callback: (state: GlobalState, prevState: GlobalState) => void,
  immediate?: boolean
): void
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `callback` | `(state, prevState) => void` | 必填，收到最新状态与上一次状态 |
| `immediate` | `boolean` | 默认 `false`；为 `true` 时订阅后立即用当前值回调一次 |
| `prevState` | `object` | 首次立即回调时通常为空对象或初始值，不要假设字段完整 |
| 返回值 | — | 无返回值，无法单独取消某一次订阅，只能整体 `off` |

副作用是向状态池注册回调，之后每次 `setGlobalState` 都会同步执行该回调，直到 `offGlobalStateChange`。

## 使用规范

1. 子应用在 `mount` 里订阅，且用 `immediate: true` 获取当前值，避免首屏拿到空用户信息。
2. 必须在子应用 `unmount` 里调用 `offGlobalStateChange`，否则重复进入会叠加多份回调，导致一次变更触发多次。
3. 回调要判空：`prevState` 在首次立即回调时可能不含完整字段，用可选链与默认值处理。
4. 回调里只做必要更新，禁止在其中再次 `setGlobalState` 修改同一字段，否则形成广播回环。
5. 回调是同步执行的，避免在其中做重计算或同步请求，会拖慢所有订阅方。
6. 基座只订阅一次（模块级），不要在组件渲染函数里订阅，组件重渲染会不断累积回调。
7. 需要按字段做副作用时先比较 `state.x !== prevState.x`，避免全量变更触发无关逻辑。

## 反例

```ts
// 错误：每次 mount 都订阅但 unmount 不取消，回退几次后一次变更触发多次回调
export async function mount(props: QiankunProps) {
  props.onGlobalStateChange?.((state) => setUser(state.user), true);
}
export async function unmount() {
  // 缺少 offGlobalStateChange
}
```

```ts
// 错误：回调里再次写同一字段，形成无限广播
props.onGlobalStateChange?.((state) => {
  if (!state.normalized) props.setGlobalState?.({ normalized: true });
});
```

## 示例

```ts
// 子应用 entry：mount 订阅、unmount 取消，immediate 保证首屏有值
import { createApp } from 'vue';
import App from './App.vue';
import { router } from './router';

let app: ReturnType<typeof createApp> | null = null;
let qiankunProps: QiankunProps | null = null;

function render(props: QiankunProps) {
  app = createApp(App);
  app.use(router);
  const el = props.container ? props.container.querySelector('#app')! : '#app';
  app.mount(el as Element);
}

export async function mount(props: QiankunProps) {
  qiankunProps = props;
  props.onGlobalStateChange?.((state, prev) => {
    // 只处理关心的字段，prev 在首次回调时可能不完整
    if (state.user?.id !== prev?.user?.id) applyUser(state.user);
    if (state.theme !== prev?.theme) applyTheme(state.theme ?? 'light');
  }, true); // 首次立即回调，避免白屏时无用户信息
  render(props);
}

export async function unmount() {
  qiankunProps?.offGlobalStateChange?.(); // 必须取消，防止回调叠加
  qiankunProps = null;
  app?.unmount();
  app = null;
}
```
