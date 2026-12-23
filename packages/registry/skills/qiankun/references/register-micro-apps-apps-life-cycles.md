---
skill: qiankun
title: registerMicroApps(apps, lifeCycles?)
category: 注册与启动
names: [registerMicroApps(apps, lifeCycles?)]
summary: 基座按路由分发子应用的注册入口，四项必填且须早于 start 调用
---

# `registerMicroApps(apps, lifeCycles?)`

> 返回目录：[index.md](../index.md)

## 用途

`registerMicroApps` 是路由式微前端的注册入口：它把每个子应用的 `name`、`entry`、`container`、`activeRule` 登记给 qiankun，并在第二个参数挂上全局生命周期钩子。注册本身不加载任何资源，真正的匹配与挂载发生在 `start` 之后的路由变化中。

## 何时使用 / 何时不用

- 用：
  - 基座按 URL 前缀自动分发子应用（最常见的接入方式）。
  - 需要为一组子应用统一挂载 `beforeLoad`、`afterMount` 等钩子。
  - 子应用需要在挂载时拿到基座能力（`props` 传函数）时，作为注册项配置。
- 不用：
  - 弹窗、侧边微件、同时并列渲染多个子应用，用 `loadMicroApp` 手动管理实例。
  - 只加载一次、不参与路由的工具型子应用，手动挂载更容易控制生命周期。
  - 尚未确定 `entry` 或部署前缀时不要先注册，配置错误会被缓存并持续复现。

## 签名与参数

```ts
registerMicroApps(apps: RegistrableApp[], lifeCycles?: FrameworkLifeCycles): void
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `apps` | `RegistrableApp[]` | 必填，注册表；每项含 `name`、`entry`、`container`、`activeRule` |
| `name` | `string` | 必填且全局唯一，是沙箱、状态、缓存的隔离键 |
| `props` | `object` | 可选，挂载时透传给子应用 `mount`，推荐传函数 |
| `loader` | `(loading: boolean) => void` | 可选，加载状态回调，可用于局部 loading |
| `lifeCycles` | `FrameworkLifeCycles` | 可选，`beforeLoad`/`beforeMount`/`afterMount`/`beforeUnmount`/`afterUnmount` |

无返回值（`void`）；副作用是写入 qiankun 内部注册表，`start` 之后按 `activeRule` 匹配并挂载。

## 使用规范

1. 必须在 `start` 之前调用；`start` 之后新增应用要重新调用 `registerMicroApps`，不要二次 `start`。
2. `name` 全局唯一，重名会让两个应用共用同一沙箱与缓存，出现状态串味与重复挂载。
3. `container` 必须是基座中已存在的节点，注册时基座布局需已渲染完成。
4. `activeRule` 与子应用 router `base`、部署目录三处前缀必须一致。
5. `props` 传函数不传值快照（`getToken: () => getToken()`），避免子应用长期持有过期 token。
6. `lifeCycles` 与注册一起传入，`start` 之后再补的钩子不会作用于已注册应用。
7. 只在基座调用，子应用侧调用会重复注册同一 entry，造成沙箱与实例混乱。

## 反例

```ts
// 错误：注册在 start 之后，首个路由不会激活子应用
start({ sandbox: true });
registerMicroApps([{ name: 'order', entry: '//cdn/order/', container: '#sub', activeRule: '/order' }]);
```

```ts
// 错误：两个应用重名，沙箱与缓存被共用
registerMicroApps([
  { name: 'app', entry: '//cdn/a/', container: '#sub', activeRule: '/a' },
  { name: 'app', entry: '//cdn/b/', container: '#sub', activeRule: '/b' },
]);
```

## 示例

```ts
// 基座 main.ts：注册 → 启动，顺序不可颠倒
import { initGlobalState, registerMicroApps, start } from 'qiankun';

const isProd = import.meta.env.PROD;

registerMicroApps(
  [
    {
      name: 'order-app', // 全局唯一
      entry: isProd ? '//cdn.example.com/order/' : '//localhost:8081',
      container: '#subapp-container', // 基座中已存在的节点
      activeRule: '/order',           // 与子应用 router base 一致
      props: { getToken: () => localStorage.getItem('token') }, // 传函数
      loader: (loading) => toggleContainerLoading(loading),
    },
    {
      name: 'user-app',
      entry: isProd ? '//cdn.example.com/user/' : '//localhost:8082',
      container: '#subapp-container',
      activeRule: '/user',
      props: { getToken: () => localStorage.getItem('token') },
    },
  ],
  {
    beforeLoad: [(app) => track('load_start', { name: app.name })],
    afterMount: [(app) => track('mounted', { name: app.name })],
  }
);

// 只调用一次
start({ sandbox: true, prefetch: ['order-app'] });
```
