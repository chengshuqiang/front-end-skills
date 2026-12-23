---
name: qiankun
title: qiankun 微前端
package: qiankun
version: 3.x
description: qiankun 微前端开发规范：registerMicroApps/start/loadMicroApp/prefetchApps/initGlobalState 等 API 的调用顺序与参数约束、生命周期钩子（beforeLoad/beforeMount/afterMount/beforeUnmount/afterUnmount）、沙箱与样式隔离（sandbox/singular/excludeAssetFilter）、路由 base 与 publicPath、Vite 子应用适配、全局通信边界、白屏与重复挂载排查。当项目使用 qiankun 或需要把多个前端应用集成到同一基座时使用。
tags: [micro-frontend, qiankun, architecture, api]
docs: https://qiankun.umijs.org/zh/api
---


# qiankun 开发规范

本文规定基座与子应用各自必须遵守的契约、API 调用顺序与禁区。未列出的配置项以安装版本官方文档为准，不要凭记忆传参。

## 适用场景

- 需要把多个独立前端应用（不同团队、不同技术栈）集成到同一基座。
- 基座需要按路由自动分发子应用，或用 `loadMicroApp` 手动挂载微件/弹窗。
- 子应用需要改造为 qiankun 可接入形态（UMD 导出生命周期、跨域、publicPath）。
- 需要设计基座与子应用之间的通信边界与全局状态。
- 排查子应用白屏、资源 404、样式污染、重复挂载、Vite 子应用加载失败。

## 版本与入口

动手前先确认安装的 qiankun 主版本，两套 API 不能混写：

| 版本 | 加载方式 | 关键差异 |
| --- | --- | --- |
| v3 | 优先 `loadMicroApp(app, configuration?, lifeCycles?)`，返回带 `mount` / `unmount` / `unload` / `getStatus` 的句柄 | 路由驱动仍可用 `registerMicroApps` + `start`，它与手动加载相互独立，直接使用 `loadMicroApp` 时通常不需要 `start`；`prefetchApps` 已废弃，预取由流式 HTML Entry 自动发现完成；错误处理导出为 `addErrorHandler` / `removeErrorHandler`，并提供 `QiankunError`、`LoadAppTimeoutError` |
| 2.x | 以 `registerMicroApps` + `start` 为主 | `start` 支持 `prefetch`；错误处理用 `addGlobalUncaughtErrorHandler` / `removeGlobalUncaughtErrorHandler` |

下文代码模板按 2.x 编写；使用 v3 时把加载与错误处理换成上表的对应导出，并核对沙箱、样式隔离配置项是否仍存在。

## 使用流程

1. 先确认项目安装的包与主版本（查 `package.json` 与 lock 文件），不同大版本的 API 不通用。
2. 在本 skill 的 [index.md](index.md) 按业务意图锁定条目，再打开对应的 `references/<file>.md`，不要一次性读全部。
3. 按该条目的"关键 API / 使用规范"写代码；属性名、事件名、导出名以安装版本的官方文档为准，不凭记忆补参数。
4. 完成后逐条对照本文件"自检清单"，并跑项目自身的类型检查、Lint 与构建。

## 通用规范

1. **一基座 + N 子应用**：基座只负责路由分发、登录态、布局、全局状态与公共依赖；业务页面全部在子应用内，禁止在基座里写业务页面。
2. **注册先于启动**：`registerMicroApps` 必须在 `start` 之前调用；`start` 只调用一次，重复调用会出现多个沙箱实例。
3. **路由前缀三处一致**：`activeRule`、子应用 router 的 `base`、部署路径（nginx / CDN 目录）必须是同一个前缀，缺一处就是白屏或 404。
4. **子应用资源用绝对路径**：生产环境 `publicPath` 指向 CDN 或部署根目录，运行时结合 `__INJECTED_PUBLIC_PATH_BY_QIANKUN__` 取；禁止依赖相对路径引用 JS/CSS。
5. **生命周期必须成对**：`mount` 里注册的一切（全局事件、定时器、图表实例、状态订阅）都要在 `unmount` 里释放；`unmount` 不彻底就会出现重复挂载与内存泄漏。
6. **卸载即隔离**：子应用样式、全局变量、原型扩展都要限定在自己命名空间内；禁止给 `window`、`document`、原型链挂业务对象。
7. **通信最小化且单向**：`initGlobalState` 只放用户信息、token、主题、语言等基座级数据；业务数据走接口，禁止把列表数据塞进全局状态。
8. **传函数不传值**：跨应用传 token / 路由方法时 `props` 传函数（`getToken: () => getToken()`），避免子应用捕获过期快照。
9. **公共依赖 external**：Vue/React/组件库由基座 CDN 提供并 external，禁止每个子应用各打一份（会出现双实例、hooks 报错、体积翻倍）。
10. **独立可运行**：子应用在脱离基座时必须能单独 `dev` 起来（靠 `__POWERED_BY_QIANKUN__` 判断），这是排障与本地开发的前提。

## 组件 / API 目录

共 37 个条目，已拆分为 `references/` 下的单文件：**先读 [index.md](index.md) 选型，再按需打开对应文件**，不要一次性读取全部。

| 分类 | 条目数 |
| --- | --- |
| 注册与启动 | 4 |
| 全局状态 | 4 |
| 异常与工具 API | 5 |
| 生命周期钩子 | 5 |
| 子应用契约与注入变量 | 4 |
| 沙箱与样式隔离 | 5 |
| 路由与资源路径 | 7 |
| 通信与 props | 3 |

完整清单与文件映射见 [index.md](index.md)。

## 代码模板

```ts
// 基座：注册 → 启动 → 全局状态 → 异常兜底（顺序不可颠倒）
import { addGlobalUncaughtErrorHandler, initGlobalState, registerMicroApps, start } from 'qiankun';

// 1. 全局状态只放基座级字段
const actions = initGlobalState({ user: null, theme: 'light' });

actions.onGlobalStateChange((state, prev) => {
  if (state.theme !== prev.theme) applyTheme(state.theme);
}, true);

// 2. 注册子应用：name 唯一，activeRule 与子应用 base 前缀一致
registerMicroApps(
  [
    {
      name: 'order-app', // 必须唯一
      entry: import.meta.env.PROD ? '//cdn.example.com/order/' : '//localhost:8081',
      container: '#subapp-container', // 基座中必须真实存在
      activeRule: '/order',           // 与子应用 router base 一致
      props: { getToken: () => getToken() }, // 传函数，避免捕获旧值
    },
  ],
  {
    beforeLoad: [(app) => console.time(`load:${app.name}`)],
    afterMount: [() => hideAppLoading()],
    afterUnmount: [(app) => console.timeEnd(`load:${app.name}`)],
  }
);

// 3. 启动：只调用一次
start({
  sandbox: { experimentalStyleIsolation: true },
  prefetch: ['order-app'], // 只预取高频子应用
});

// 4. 异常兜底：必须给用户可见提示
const onError = (event: unknown) => {
  console.error('子应用异常', event);
  showReloadTip();
};
addGlobalUncaughtErrorHandler(onError);
```

```ts
// 子应用（Vue）：三个生命周期齐全，unmount 彻底释放
import { createApp, type App as VueApp } from 'vue';
import Root from './App.vue';
import { router } from './router';

let app: VueApp | null = null;
let timer: number | null = null;
let qiankunProps: QiankunProps | null = null;

function render(props: QiankunProps = {}) {
  app = createApp(Root);
  app.use(router);
  const el = props.container ? props.container.querySelector('#app')! : '#app';
  app.mount(el as Element);
}

export async function bootstrap() {}

export async function mount(props: QiankunProps) {
  qiankunProps = props;
  // 订阅全局状态，immediate 保证拿到当前值
  props.onGlobalStateChange?.((state) => store.commit('setUser', state.user), true);
  render(props);
  timer = window.setInterval(syncToken, 60_000); // 记录所有副作用，便于 unmount 清理
}

export async function unmount() {
  if (timer) window.clearInterval(timer);   // 清定时器
  timer = null;
  qiankunProps?.offGlobalStateChange?.();  // 取消全局状态订阅
  qiankunProps = null;
  app?.unmount();                          // 卸载实例
  app = null;
}

// 独立运行时直接渲染，被基座加载时由 mount 驱动
if (!window.__POWERED_BY_QIANKUN__) {
  render();
}
```

## 常见错误对照

| 现象 | 根因 | 正确做法 |
| --- | --- | --- |
| 子应用白屏、控制台无报错 | `publicPath` 指向错误 | 生产填 CDN 绝对路径，开发填 devServer 地址，并用注入变量兜底 |
| 静态资源 / chunk 404 | 入口 HTML 用相对路径引用资源 | 设置 `publicPath` 与部署前缀，运行时拼接 `__INJECTED_PUBLIC_PATH_BY_QIANKUN__` |
| 切回子应用时挂载两次、事件重复触发 | `unmount` 未清理实例与副作用 | 完整销毁实例、清定时器、off 全局事件与状态订阅 |
| 子应用样式污染基座 | 全局 CSS 选择器无前缀 | 开 `experimentalStyleIsolation`，子应用样式加命名前缀 |
| 切换路由后子应用不出现 | `activeRule` 与 router `base` 不一致 | 统一前缀，部署目录同名 |
| 基座拉取子应用失败 | devServer / CDN 未开 CORS | 子应用 `headers: { 'Access-Control-Allow-Origin': '*' }` |
| Vite 子应用加载报错 | qiankun 不原生支持 ESM 子应用 | 接 `vite-plugin-qiankun` 导出生命周期，并开 `server.cors`、`server.origin` |
| 子应用报 `zone` 相关错误 | Angular zone 与沙箱冲突 | 调整 `sandbox` 配置，必要时对该子应用关闭沙箱 |
| 全局变量互相覆盖 | 子应用往 `window` 挂变量 | 业务状态放模块作用域，必须共享时通过基座 API |
| 组件库双实例、hooks 报错 | 公共依赖未 external | Vue/React/组件库 external + 基座 CDN 提供，并共享 `window` 上的同一实例 |

## 自检清单

- [ ] `registerMicroApps` 在 `start` 前调用，`start` 只调用一次
- [ ] 三个生命周期（bootstrap/mount/unmount）齐全，`unmount` 释放所有副作用
- [ ] `activeRule`、子应用 router `base`、部署路径三处前缀一致
- [ ] `publicPath` 开发/生产都正确，子应用 devServer 与 CDN 均开 CORS
- [ ] 子应用可独立运行（`__POWERED_BY_QIANKUN__` 分支存在）
- [ ] 公共依赖已 external，无重复实例
- [ ] 全局状态只含基座级字段，订阅有对应 `offGlobalStateChange`
- [ ] `loadMicroApp` 场景有显式 `unmount`，容器无残留节点
- [ ] 已注册全局异常兜底，失败时有用户可见提示与重试
