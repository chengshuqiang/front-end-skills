---
skill: qiankun
title: bootstrap
category: 子应用契约与注入变量
names: [bootstrap, mount, unmount]
summary: 子应用必须导出的三个生命周期及 mount 收到的 props 契约
---

# `bootstrap` / `mount` / `unmount`

> 返回目录：[index.md](../index.md)

## 用途

这三个生命周期是子应用接入 qiankun 的全部契约：子应用必须以 UMD 格式（或等价的可被脚本执行环境取到的形式）导出它们，qiankun 才能在合适的时机驱动子应用渲染与销毁。`mount` 的入参 `props` 是基座与子应用之间唯一官方数据通道，包含容器、应用名、全局状态动作等。

## 何时使用 / 何时不用

- 用：
  - 任何以微前端形式被基座加载的子应用都必须导出这三个函数。
  - 子应用需要同时支持独立运行与被基座加载时，按 `__POWERED_BY_QIANKUN__` 分支处理渲染入口。
  - 子应用内部有需要一次性初始化的逻辑（配置、埋点 SDK）时放在 `bootstrap`。
- 不用：
  - 纯 `loadMicroApp` 加载的微件同样需要三个生命周期，没有例外。
  - 不要再额外导出一个默认对象来「兼容」，qiankun 只识别具名导出。
  - 不要在 `bootstrap` 里做渲染，那时容器还没有交给子应用。

## 签名与参数

```ts
export async function bootstrap(): Promise<void>;
export async function mount(props: QiankunProps): Promise<void>;
export async function unmount(props: QiankunProps): Promise<void>;
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `bootstrap` | `() => Promise<void>` | 首次加载时调用一次，做全局一次性初始化 |
| `mount` | `(props) => Promise<void>` | 每次挂载调用，负责创建实例并渲染 |
| `unmount` | `(props) => Promise<void>` | 每次卸载调用，负责销毁实例与释放副作用 |
| `props.container` | `HTMLElement` | 基座传入的容器节点，挂载点要在其中查找 |
| `props.name` | `string` | 应用名，与注册时的 `name` 一致 |
| `props.onGlobalStateChange` / `setGlobalState` / `offGlobalStateChange` | `function` | 全局状态动作，来自基座 `initGlobalState` |
| `props.getToken` 等 | 自定义 | 基座通过注册项 `props` 追加的业务能力 |

三个函数都应返回 Promise 或同步完成；qiankun 等待 `mount` 完成后才触发 `afterMount`。

## 使用规范

1. 必须使用具名导出（`export function mount`），default export 不会被识别，表现为「加载成功但页面空白」。
2. 构建产物必须是 UMD 或可被脚本执行环境访问的格式（webpack `libraryTarget: 'umd'`、`library: '子应用名'`），ESM 直出需要额外插件。
3. `mount` 与 `unmount` 必须成对：`mount` 里创建的一切（实例、定时器、监听、端上订阅）都要在 `unmount` 释放，否则重复进入会出现双份行为。
4. `mount` 里不要重复初始化 router，router 应在模块级创建一次，重复创建会导致多次导航与 history 监听叠加。
5. 容器内挂载点要通过 `props.container.querySelector('#app')` 获取，不能直接用全局 `#app`，否则多个应用会抢同一节点。
6. 独立运行分支必须保留：`if (!window.__POWERED_BY_QIANKUN__) { render(); }`，这是本地开发与排障的前提。
7. `bootstrap` 只在首次加载时执行一次，不要依赖它做每次挂载都需要的工作。
8. `unmount` 结束后不要保留对实例的引用，下次 `mount` 重新创建，禁止复用已销毁实例。

## 反例

```ts
// 错误：default export，qiankun 取不到生命周期，页面空白
export default { mount, unmount };
```

```ts
// 错误：使用全局 #app 作为挂载点，与基座节点冲突
export async function mount() {
  createApp(App).mount('#app'); // 应使用 props.container
}
```

```ts
// 错误：mount 创建定时器，unmount 不清理，重复进入后定时器叠加
export async function mount() {
  setInterval(syncToken, 60_000);
}
```

## 示例

```ts
// 子应用 entry：三生命周期齐全，卸载彻底
import { createApp, type App as VueApp } from 'vue';
import Root from './App.vue';
import { router } from './router';

let app: VueApp | null = null;
let timer: number | null = null;
let qiankunProps: QiankunProps | null = null;

function render(props: QiankunProps = {}) {
  app = createApp(Root);
  app.use(router);
  // 挂载点必须在基座给的容器内查找
  const el = props.container ? props.container.querySelector('#app') : document.querySelector('#app');
  app.mount(el as Element);
}

export async function bootstrap() {
  // 一次性初始化：埋点 SDK、全局配置
  initTracker();
}

export async function mount(props: QiankunProps) {
  qiankunProps = props;
  props.onGlobalStateChange?.((state) => store.commit('sync', state), true);
  render(props);
  timer = window.setInterval(syncToken, 60_000);
}

export async function unmount() {
  if (timer) window.clearInterval(timer);
  timer = null;
  qiankunProps?.offGlobalStateChange?.();
  qiankunProps = null;
  app?.unmount();
  app = null;
}

// 独立运行：不被基座加载时自行渲染
if (!window.__POWERED_BY_QIANKUN__) {
  render();
}
```
