---
skill: qiankun
title: loadMicroApp
category: 通信与 props
names: [loadMicroApp]
summary: 手动挂载微件时按需传参，参数变化用返回实例的 update 更新而不重建实例
---

# `loadMicroApp`

> 返回目录：[index.md](../index.md)

## 用途

`loadMicroApp` 用于不经过路由的手动挂载（弹窗、侧栏微件、同页多实例），返回可编程的实例控制器。它与注册式接入的关键差别是「参数可随时更新」：业务参数变化时调用 `update` 把新 `props` 递给子应用，保留子应用内部状态，而不是销毁重建。

## 何时使用 / 何时不用

- 用：
  - 微件需要随业务参数（订单 id、选中设备、筛选条件）刷新内容。
  - 参数变化频繁、重建成本高（重建会丢表单内容与滚动位置）。
  - 需要在打开、切换、关闭三个时机精确控制挂载与卸载。
- 不用：
  - 参数只在打开时确定一次，直接作为首次 `props` 传入，不必引入 `update`。
  - 按路由分发的整页应用用注册式接入，不要手写实例。

## 签名与参数

```ts
loadMicroApp(app: LoadableApp, configuration?: FrameworkConfiguration, lifeCycles?: FrameworkLifeCycles): MicroApp
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `app.props` | `object` | 首次挂载传给 `mount` 的参数，也是 `update` 的作用对象 |
| `update(props?)` | `(props?: object) => Promise<void>` | 更新 `props` 并通知子应用，不重新 `mount` |
| `mount()` / `unmount()` | `() => Promise<void>` | 显式控制挂载与卸载，`loadMicroApp` 不会自动挂载 |
| 触发时机 | — | `update` 是否触发额外生命周期钩子以安装版本为准 |

返回 `MicroApp` 控制器；`update` 的副作用是子应用收到新 `props`，内部状态、DOM 与滚动位置保持不变。

## 使用规范

1. `update` 只更新 `props`，需要重置状态就 `unmount` 后重新 `loadMicroApp`，不要用它重新初始化。
2. `update` 异步且按调用顺序生效，连续快速调用需在基座侧防抖或丢弃过期请求。
3. 子应用首挂与更新要走同一套参数处理逻辑，只在 `mount` 里读一次会导致 `update` 后页面不刷新。
4. `name` 带业务 id 区分实例，同名多实例只会持有一个引用，更新会打到错误对象。
5. 弹窗关闭、组件销毁必须 `unmount`，只清 DOM 会留下定时器、监听与沙箱实例。
6. `configuration`（沙箱、`singular`）不参与 `update`，需要变更只能重建实例。

## 反例

```ts
// 错误：靠重建实例「更新参数」，子应用状态与滚动位置全部丢失
await widget?.unmount();
widget = loadMicroApp({ ...app, props: { orderId } });
```

```ts
// 错误：子应用只在 mount 里读一次 props，update 之后页面没有任何变化
export async function mount(props) { render(props.orderId); }
```

## 示例

```ts
// 基座：微件随业务参数更新，关闭时彻底卸载
import { loadMicroApp, type MicroApp } from 'qiankun';

let widget: MicroApp | null = null;
// 传函数而非值快照，子应用每次都能取到最新 token
const propsOf = (orderId: string) => ({ orderId, getToken: () => localStorage.getItem('token') ?? '' });

export async function openWidget(orderId: string) {
  widget = loadMicroApp({
    name: `order-widget-${orderId}`, // 区分实例
    entry: '//cdn.example.com/order-widget/',
    container: '#widget-container',
    props: propsOf(orderId),
  });
  await widget.mount();
}

// 只更新参数，不重建实例；连续调用需调用方防抖
export const switchOrder = (orderId: string) => widget?.update(propsOf(orderId));

export async function closeWidget() {
  await widget?.unmount(); // 必须显式卸载
  widget = null;
}
```
