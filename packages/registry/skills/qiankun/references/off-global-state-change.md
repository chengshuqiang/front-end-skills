---
skill: qiankun
title: offGlobalStateChange()
category: 全局状态
names: [offGlobalStateChange()]
summary: 取消当前应用的全部全局状态订阅，必须在子应用 unmount 中调用
---

# `offGlobalStateChange()`

> 返回目录：[index.md](../index.md)

## 用途

`offGlobalStateChange` 取消当前应用注册在全局状态池上的全部订阅。它与 `onGlobalStateChange` 精确配对：订阅加在 `mount`，取消必须放在 `unmount`。缺少这一步不会立刻报错，但会在反复进入子应用后表现为「一次状态变更触发多次回调」，是微前端里最难排查的泄漏之一。

## 何时使用 / 何时不用

- 用：
  - 子应用每次 `unmount` 都必须调用，无论是否真的订阅过，调用应保持无副作用。
  - 基座侧临时订阅（如某个弹窗打开期间）在关闭时取消。
  - 子应用需要「停止接收」而非卸载（如进入低功耗模式）时，可先取消再按需重新订阅。
- 不用：
  - 不要用它代替子应用内部的定时器、事件监听清理，它只管全局状态订阅。
  - 不要指望它能取消别家应用的订阅，作用域是调用方自己。

## 签名与参数

```ts
offGlobalStateChange(): boolean
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| 入参 | — | 无参数，无法指定取消某一个回调 |
| 作用域 | — | 仅取消当前应用（当前 `props` 来源）的订阅 |
| 返回值 | `boolean` | 表示是否成功取消，具体语义以安装版本为准 |
| 幂等性 | — | 可重复调用，未订阅时调用不应报错 |

副作用是移除该应用在状态池中的全部回调，之后 `setGlobalState` 不再触发它的处理逻辑。

## 使用规范

1. 必须在子应用 `unmount` 中调用，且要在销毁实例之前或之后都行，但不能漏。
2. 无法只取消单个回调，因此同一应用不要为同一事件注册多个订阅；需要分组控制时自行维护回调内的开关标记。
3. 调用后若仍需状态，应在下次 `mount` 重新订阅并带 `immediate: true`，不要假设订阅会自动恢复。
4. 取消后不要继续使用旧的 `onGlobalStateChange` 引用操作状态池，避免状态语义混乱。
5. 基座侧的临时订阅也要配对取消，基座通常只订阅一次全局，不要在组件卸载时误取消全局订阅。
6. 与 `setGlobalState` 的顺序无关，但卸载流程里应先停止业务写入再取消订阅。
7. 排查「回调重复触发」时，先确认 `offGlobalStateChange` 是否在每条卸载路径都执行（路由离开、手动卸载、异常兜底）。

## 反例

```ts
// 错误：unmount 只卸载实例，不取消订阅，回退三次后一次变更触发三次回调
export async function unmount() {
  app?.unmount();
  app = null;
}
```

```ts
// 错误：在基座组件卸载时取消全局订阅，子应用整体失去状态通道
onUnmounted(() => globalActions.offGlobalStateChange());
```

## 示例

```ts
// 子应用：订阅与取消成对，卸载路径全部覆盖
import { createApp } from 'vue';
import App from './App.vue';

let app: ReturnType<typeof createApp> | null = null;
let props: QiankunProps | null = null;
let subscribed = false;

export async function mount(nextProps: QiankunProps) {
  props = nextProps;
  if (props.onGlobalStateChange && !subscribed) {
    props.onGlobalStateChange((state) => store.commit('sync', state), true);
    subscribed = true;
  }
  app = createApp(App);
  app.mount('#app');
}

export async function unmount() {
  // 先停止业务写入，再取消订阅，最后销毁实例
  store.commit('reset');
  props?.offGlobalStateChange?.();
  subscribed = false;
  app?.unmount();
  app = null;
  props = null;
}
```
