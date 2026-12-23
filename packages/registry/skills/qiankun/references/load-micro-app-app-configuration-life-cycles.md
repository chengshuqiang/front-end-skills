---
skill: qiankun
title: loadMicroApp(app, configuration?, lifeCycles?)
category: 注册与启动
names: [loadMicroApp(app, configuration?, lifeCycles?)]
summary: 手动加载子应用实例，返回 mount/unmount/update/getStatus 控制器
---

# `loadMicroApp(app, configuration?, lifeCycles?)`

> 返回目录：[index.md](../index.md)

## 用途

`loadMicroApp` 用于不依赖路由的手动挂载：弹窗里的子应用、侧边微件、同页并存的多个子应用、非路由页面。它立即返回一个实例控制器，由业务代码自己决定何时挂载、何时卸载、何时更新参数，因此生命周期的所有权在调用方，而不是 qiankun 的路由监听。

## 何时使用 / 何时不用

- 用：
  - 弹窗、抽屉、侧边面板里嵌入另一个团队的应用。
  - 同一页面需要并列渲染多个子应用（需自行保证容器独立）。
  - 需要在特定交互后才加载的应用，例如点击按钮再拉取。
  - 需要主动更新传入参数（`update`）而保留子应用内部状态。
- 不用：
  - 子应用按 URL 前缀分发时，用 `registerMicroApps` + `start`，不必手写生命周期。
  - 只需要显示一次、不涉及子应用隔离的组件，直接做 npm 包或组件复用更轻。
  - 用 `loadMicroApp` 替代路由方案时不要忘记卸载，长期驻留会累积实例。

## 签名与参数

```ts
loadMicroApp(app: LoadableApp, configuration?: FrameworkConfiguration, lifeCycles?: FrameworkLifeCycles): MicroApp
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `app.name` | `string` | 必填，实例标识，同名重复加载会生成多个实例 |
| `app.entry` | `string` | 必填，子应用 HTML 绝对地址 |
| `app.container` | `string \| HTMLElement` | 必填，承载容器 |
| `app.props` | `object` | 可选，挂载参数，`update` 只能更新该字段 |
| `configuration` | `object` | 可选，`sandbox`、`singular`、`excludeAssetFilter` 等 |
| `lifeCycles` | `object` | 可选，与注册式一致的生命周期钩子 |

返回 `MicroApp` 控制器：`mount()`、`unmount()`、`update(props?)`、`getStatus()`，需由调用方显式卸载。

## 使用规范

1. 必须显式调用返回实例的 `unmount()`；组件销毁、弹窗关闭、路由离开都要触发，否则实例常驻。
2. `update(props)` 只用于更新参数，不要用它「重新挂载」，重挂载会丢子应用内部状态。
3. 每个实例使用独立容器，多个 `loadMicroApp` 共用同一容器会互相覆盖 DOM。
4. `name` 要区分业务实例（如带 id 后缀），同名重复加载会得到两个实例却只持有一个引用。
5. 卸载后再进入要重新 `loadMicroApp`，旧实例不可复用；`getStatus()` 只用于判断状态，不要用它驱动渲染。
6. `props` 里的函数要稳定引用或每次都重新构造，避免子应用拿到过期闭包。
7. 容器在挂载前必须已存在于文档中，弹窗场景要等弹窗 DOM 渲染完成再调用。

## 反例

```ts
// 错误：关闭弹窗只销毁 DOM，不卸载实例，子应用定时器与监听继续运行
function closeModal() {
  modalRoot.innerHTML = '';
  // 缺少 microApp.unmount()
}
```

```ts
// 错误：用 update 期望重新初始化子应用，内部状态没有重置
microApp.update({ id: 2 }); // 子应用不会重新 mount
```

## 示例

```ts
// 基座：弹窗内挂载子应用，关闭时彻底卸载
import { loadMicroApp, type MicroApp } from 'qiankun';

let microApp: MicroApp | null = null;

export async function openOrderModal(orderId: string) {
  const modal = await openModal(); // 确保容器已插入文档
  microApp = loadMicroApp(
    {
      name: `order-widget-${orderId}`, // 区分不同实例
      entry: import.meta.env.PROD ? '//cdn.example.com/order-widget/' : '//localhost:8083',
      container: modal.querySelector('#widget-container') as HTMLElement,
      props: { orderId, getToken: () => localStorage.getItem('token') },
    },
    { sandbox: true, singular: false }, // 允许多个微件并存
    { afterMount: [() => modal.markReady()] }
  );
  await microApp.mount();
}

export async function updateOrderModal(orderId: string) {
  // 只更新参数，不重新挂载
  await microApp?.update({ orderId });
}

export async function closeOrderModal() {
  await microApp?.unmount(); // 必须显式卸载
  microApp = null;
}
```
