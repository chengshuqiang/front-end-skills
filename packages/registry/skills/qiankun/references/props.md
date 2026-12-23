---
skill: qiankun
title: props
category: 通信与 props
names: [props]
summary: 注册或手动挂载时向子应用下发基座能力，传函数不传值快照，禁止传实例与 DOM
---

# `props`

> 返回目录：[index.md](../index.md)

## 用途

`props` 是基座向子应用下发数据的配置项，写在注册项或 `loadMicroApp` 的 `app` 里，最终并入子应用 `mount(props)` 的入参。它是官方唯一的「基座 → 子应用」注入通道，适合传 `getToken()`、`navigate()` 这类能力函数。传值的形态决定了子应用会不会拿到过期快照、会不会把基座对象长期拖在内存里。

## 何时使用 / 何时不用

- 用：
  - 子应用需要调用基座能力：`getToken()`、`navigate()`、`openSetting()`。
  - 需要注入环境信息（版本号、灰度标记、当前租户 id）。
  - 微件场景把业务参数（`orderId`、`deviceId`）交给子应用。
- 不用：
  - 需要多方共享、持续变化的数据用 `initGlobalState`，不要给每个应用各传一份。
  - 业务数据（列表、详情）走接口，不要通过 `props` 搬运。
  - DOM 节点、组件实例、Vuex/Pinia store 不要塞进来，跨沙箱引用会失效且容易泄漏。

## 签名与参数

```ts
// 注册式
registerMicroApps([{ name, entry, container, activeRule, props }])
// 手动挂载
loadMicroApp({ name, entry, container, props }, configuration?, lifeCycles?)
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `props` | `Record<string, any>` | 可选，默认空对象，会浅合并进子应用 `mount` 的入参 |
| 内置字段 | — | `container`、`name`、`onGlobalStateChange`、`setGlobalState`、`offGlobalStateChange` 由 qiankun 注入，不要覆盖 |
| 更新方式 | — | 注册式无更新 `props` 的 API，运行期变化走全局状态；`loadMicroApp` 用实例 `update` |
| 取值约束 | — | 只放普通值或函数；函数跨沙箱按引用传递，实例与 DOM 不可用 |

无返回值；副作用是子应用 `mount` 收到额外入参，子应用会长期持有其中的引用。

## 使用规范

1. 传函数不传值：`getToken: () => getToken()`，不要 `token: getToken()`，否则子应用刷新后仍用旧 token。
2. 不要覆盖 qiankun 内置字段（`container`、`name`、状态动作），覆盖会导致挂载点或订阅异常。
3. 自定义字段用语义化命名，避免与内置字段重名，也便于在子应用侧做类型声明。
4. 注册式的 `props` 在注册时固定，运行期会变的数据放全局状态，不要靠重新注册来更新。
5. `loadMicroApp` 的 `props` 变化用实例 `update` 更新，不要卸载重建，否则丢子应用内部状态。
6. 不传大对象与不可序列化值：组件实例、DOM、`store` 跨沙箱不可用，还会让基座对象无法回收。
7. 子应用要容忍字段缺失：独立运行时 `props` 是空对象，基座能力一律可选调用（`props.getToken?.()`）。
8. 敏感信息按需取用：token 传取值函数而非明文快照，减少被日志或错误上报带出的风险。

## 反例

```ts
// 错误：传值快照，token 过期后子应用拿到的永远是旧值
props: { token: getToken() }
```

```ts
// 错误：把 DOM 与组件实例塞进 props，跨沙箱引用失效并造成泄漏
props: { container: document.querySelector('#app'), root: vueApp }
```

## 示例

```ts
// 基座 shared/props.ts：只下发能力与环境信息
export const sharedProps = {
  appVersion: import.meta.env.VITE_APP_VERSION,
  getToken: () => localStorage.getItem('token') ?? '', // 传函数，不传值快照
  navigate: (url: string) => history.pushState(null, '', url),
};

// 注册式：props 在注册时固定
registerMicroApps([
  { name: 'order', entry: '//cdn.example.com/order/', container: '#subapp-container', activeRule: '/order', props: sharedProps },
]);

// 手动挂载：业务参数随微件变化，用 update 更新而不是重建
const widget = loadMicroApp({
  name: `order-widget-${orderId}`,
  entry: '//cdn.example.com/order-widget/',
  container: '#widget-container',
  props: { ...sharedProps, orderId },
});
await widget.mount();
```
