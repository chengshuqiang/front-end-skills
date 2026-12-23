---
name: qiankun
title: qiankun 微前端
package: qiankun
description: qiankun 微前端接入规范：主应用 registerMicroApps/loadMicroApp、子应用生命周期改造、路由 base 与 publicPath、沙箱与样式隔离、全局状态通信、Vite 子应用适配、常见白屏与重复加载排查。当项目使用 qiankun 或需要把多个前端应用集成到同一基座时使用。
tags: [micro-frontend, qiankun, architecture]
docs: https://qiankun.umijs.org/zh
---

# qiankun 微前端规范

## 架构约定

1. **一个基座 + N 个子应用**，基座负责路由分发、登录态、布局、全局状态；子应用只负责业务页面。
2. **子应用必须导出生命周期**：`bootstrap` / `mount` / `unmount`，可选用 `update`。
3. **子应用路由统一加前缀**（如 `/order`），基座用 `activeRule: '/order'`，避免路由互相抢占。
4. **公共依赖走 externals + 基座 CDN**（Vue/React/组件库），避免重复打包导致体积翻倍与实例冲突。
5. **通信优先 `initGlobalState`**，只传最小必要数据（用户信息、token、主题），业务数据走接口。

## 基座实现

```ts
import { initGlobalState, registerMicroApps, start } from 'qiankun';

const actions = initGlobalState({ user: null, theme: 'light' });
actions.onGlobalStateChange((state, prev) => {
  if (state.theme !== prev.theme) applyTheme(state.theme);
});

registerMicroApps([
  {
    name: 'order-app',
    entry: import.meta.env.PROD ? '//cdn.example.com/order/' : '//localhost:8081',
    container: '#subapp-container',
    activeRule: '/order',
    props: { token: () => getToken() },   // 用函数传动态值，避免捕获旧值
  },
], {
  beforeLoad: [async (app) => console.time(`load:${app.name}`)],
  afterUnmount: [async (app) => console.timeEnd(`load:${app.name}`)],
});

start({ sandbox: { experimentalStyleIsolation: true }, prefetch: 'all' });
```

## 子应用改造

### Webpack / Vue CLI

```js
// vue.config.js —— 输出 UMD，供基座加载
module.exports = {
  publicPath: process.env.NODE_ENV === 'production' ? '/order/' : '/',
  configureWebpack: {
    output: { library: 'orderApp', libraryTarget: 'umd', chunkLoadingGlobal: 'webpackJsonp_orderApp' },
  },
  devServer: { headers: { 'Access-Control-Allow-Origin': '*' } },  // 必须允许跨域
};
```

```ts
// main.ts
let app: App | null = null;
function render(props: QiankunProps = {}) {
  app = createApp(Root);
  app.mount(props.container ? props.container.querySelector('#app')! : '#app');
}
export async function bootstrap() {}
export async function mount(props: QiankunProps) {
  props.onGlobalStateChange?.((state) => store.commit('setUser', state.user));
  render(props);
}
export async function unmount() {
  app?.unmount();
  app = null;
}
// 独立运行时也保持可用
if (!window.__POWERED_BY_QIANKUN__) render();
```

### Vite 子应用
- qiankun 不原生兼容 ES Module 子应用，需用 `vite-plugin-qiankun`（或 `vite-plugin-qiankun-help`）导出生命周期并改写入口。
- 开发环境确保 `server.cors: true`、`server.origin` 指向真实地址，否则基座加载 CSS/JS 失败。

## 常见故障排查

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 子应用白屏 | `publicPath` 未指向子应用域名 | 生产改 CDN 绝对路径，开发用 devServer 地址 |
| 资源 404 | 入口 HTML 用相对路径 | `publicPath: '/'` 或子应用部署前缀 |
| 子应用重复挂载 | 未在 unmount 中清理实例/定时器 | unmount 完整销毁，路由事件 off |
| 样式互相污染 | CSS 全局选择器 | 开启 `experimentalStyleIsolation`，加子应用前缀 |
| 基座路由跳转子应用不生效 | activeRule 与子应用路由 base 不一致 | 统一前缀并设置子应用 router base |
| Vite 子应用加载失败 | 未用插件 + CORS 缺失 | 接 vite-plugin-qiankun，开 CORS |

## 自检清单

- [ ] 三个生命周期齐全且 unmount 释放资源
- [ ] 子应用路由 base 与 activeRule 一致
- [ ] publicPath 在开发/生产都正确（含 CORS）
- [ ] 公共依赖 external，无重复实例
- [ ] 全局状态单向、最小化
- [ ] 独立运行与集成运行都可用
