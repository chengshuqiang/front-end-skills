---
skill: qiankun
title: prefetchApps(apps, importEntryOpts?)
category: 注册与启动
names: [prefetchApps(apps, importEntryOpts?)]
summary: 浏览器空闲时手动预取指定子应用资源，降低首次切换的白屏时间
---

# `prefetchApps(apps, importEntryOpts?)`

> 返回目录：[index.md](../index.md)

## 用途

`prefetchApps` 手动预取子应用的 HTML 与静态资源，把「首次进入某子应用」的下载成本提前到浏览器空闲期。它适合首屏不需要、但用户很可能访问的模块（如首页进入后最常点的订单），用来把切换时的白屏时间从数秒压到接近零。

## 何时使用 / 何时不用

- 用：
  - 首屏只用到基座，用户最常访问的 1 到 2 个子应用可以延后预取。
  - 需要精确控制预取时机（如首屏交互完成、埋点上报之后）时，比 `start({ prefetch })` 更可控。
  - 需要在特定条件下才预取（登录完成后、网络状态良好时）。
- 不用：
  - 不要预取全部子应用，尤其移动端弱网与首屏关键路径上，会与首屏资源抢带宽。
  - 低频应用（一季度用一次）不值得预取，下载成本无法摊薄。
  - 已经在 `start({ prefetch: 'all' })` 中覆盖过的应用不要再手动重复预取。

## 签名与参数

```ts
prefetchApps(apps: Array<{ name: string; entry: string }>, importEntryOpts?: ImportEntryOpts): void
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `apps` | `Array<{ name, entry }>` | 必填，只取名称与入口地址，其余注册字段不需要 |
| `importEntryOpts` | `object` | 可选，传给 `import-html-entry` 的加载选项，如自定义 `fetch` |
| 调度方式 | — | 内部在浏览器空闲时执行，调用即返回，不阻塞当前任务 |
| 返回值 | — | 无明确返回值，预取完成的时机不可直接等待，以安装版本为准 |

副作用是发起子应用 HTML 与脚本的网络请求并写入 qiankun 缓存，后续真实加载命中缓存不再重复下载。

## 使用规范

1. 不要在首屏渲染前调用，应放在首屏可交互之后（`runAfterFirstMounted`、`load` 事件之后或业务埋点回调里）。
2. 一次只传 1 到 3 个高频应用，`entry` 必须与注册时完全一致，否则缓存不命中，等于多下载一次。
3. 移动端或 `navigator.connection.saveData` 为真时跳过预取，避免消耗用户流量。
4. 预取会占用并发连接，不要与首屏懒加载资源同时启动，必要时用 `setTimeout` 延后。
5. 预取失败不应影响业务，不要把它包在 try/catch 里当作错误上报阻塞流程。
6. 需要按优先级分批时分成多次调用，先高频应用，再低频应用，不要一次传全量。
7. 预取只是提前下载，不会挂载子应用；挂载仍由路由或 `loadMicroApp` 触发。

## 反例

```ts
// 错误：在入口文件顶部同步预取全部子应用，直接抢占首屏带宽
import { prefetchApps } from 'qiankun';
prefetchApps(allApps);
```

```ts
// 错误：预取用的 entry 与注册时不一致，缓存无法复用
prefetchApps([{ name: 'order', entry: '//localhost:8081/' }]);
registerMicroApps([{ name: 'order', entry: '//cdn.example.com/order/', container: '#sub', activeRule: '/order' }]);
```

## 示例

```ts
// 基座：首屏就绪后按需预取 1 到 2 个高频子应用
import { prefetchApps, registerMicroApps, runAfterFirstMounted, start } from 'qiankun';

const isProd = import.meta.env.PROD;
const entryOf = (name: string, devPort: number) =>
  isProd ? `//cdn.example.com/${name}/` : `//localhost:${devPort}`;

registerMicroApps([
  { name: 'order', entry: entryOf('order', 8081), container: '#subapp-container', activeRule: '/order' },
  { name: 'report', entry: entryOf('report', 8082), container: '#subapp-container', activeRule: '/report' },
]);

start();

runAfterFirstMounted(() => {
  // 只在网络良好时预取，entry 必须与注册时一致才能命中缓存
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return;

  setTimeout(() => {
    prefetchApps([{ name: 'order', entry: entryOf('order', 8081) }]);
  }, 2000);
});
```
