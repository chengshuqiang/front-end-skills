---
skill: qiankun
title: prefetch
category: 沙箱与样式隔离
names: [prefetch]
summary: start 的全局预取策略，在浏览器空闲期提前下载指定子应用资源以减少首次切换白屏
---

# `prefetch`

> 返回目录：[index.md](../index.md)

## 用途

`prefetch` 是 2.x 中 `start` 的全局预取策略：qiankun 在浏览器空闲时按策略提前下载子应用的 HTML 与静态资源并写入缓存，用户真正切过去时直接挂载，把首次切换的白屏时间从数秒压到接近零。它是「启动时一次性读取的全局策略」，与可随时多次调用的 `prefetchApps` 是两套入口，不要混用。

> 版本提示：v3 已废弃 `prefetchApps`，预取改由流式 HTML Entry 加载时自动发现资源完成；`start({ prefetch })` 是否仍生效请按安装版本核对，不要跨版本照搬本节配置。

## 何时使用 / 何时不用

- 用：
  - 子应用数量不多（3 到 5 个）且访问概率高，来回切换是常态。
  - 桌面端、内网、带宽充足的管理后台，预取收益明显。
  - 想用统一策略管理预取，不想在各处手写 `prefetchApps`。
- 不用：
  - 移动端、弱网、`navigator.connection.saveData` 为真时不要预取，会与首屏抢带宽并消耗流量。
  - 子应用多、单个体积大时不要 `'all'`，全量预取会明显拖累首屏指标。
  - 低频应用（一个季度用一次）预取了也用不上，属于纯浪费。

## 签名与参数

```ts
start({ prefetch: boolean | 'all' | string[] | ((apps: Array<{ name: string; entry: string }>) => boolean) })
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `prefetch` | `boolean \| 'all'` | 默认关闭；为 `true` 或 `'all'` 时预取全部已注册应用 |
| `prefetch` | `string[]` | 应用名数组，只预取列出的子应用，名称须与注册时严格一致 |
| `prefetch` | `(apps) => boolean` | 函数形式入参为已注册应用列表，返回是否预取，具体签名以安装版本为准 |
| 执行时机 | — | 浏览器空闲时调度，`start` 调用即返回，不阻塞首屏渲染 |
| 与 `prefetchApps` 关系 | — | `prefetch` 只在 `start` 时决定一次，`prefetchApps` 可在任意时机多次调用 |

无返回值；副作用是发起网络请求并写入 qiankun 资源缓存，预取成功不会挂载任何子应用。

## 使用规范

1. 用应用名数组而不是 `'all'`，只列高频的 1 到 3 个应用，其余交给 `prefetchApps` 按需触发。
2. 预取与首屏资源共享带宽，首屏关键路径未完成前不要启用，必要时延后到 `runAfterFirstMounted` 之后手动预取。
3. 移动端按网络状况开关：`saveData` 为真或 `effectiveType` 为 `2g` / `3g` 时跳过。
4. 名称必须与 `registerMicroApps` 里的 `name` 完全一致，写错不报错，只是静默不预取。
5. `prefetch` 只覆盖注册式应用；纯 `loadMicroApp` 的微件不在预取范围，需要预取就用 `prefetchApps`。
6. 策略在 `start` 时读取一次，启动后再改配置不会生效。
7. 预取失败不影响业务，不要把它当错误上报并阻塞后续流程。
8. 缓存命中依赖 `entry` 一致，开发与生产地址不同，不要跨环境套用预取预期。

## 反例

```ts
// 错误：全量预取且与首屏同时启动，弱网下首屏明显变慢
start({ prefetch: 'all' });
```

```ts
// 错误：应用名写错，静默不预取，看着像「策略没生效」
start({ prefetch: ['order-app'] }); // 注册时的 name 是 'order'
```

## 示例

```ts
// 基座：只预取高频应用，弱网与省流模式跳过
import { registerMicroApps, start } from 'qiankun';

const isProd = import.meta.env.PROD;
const entryOf = (name: string, devPort: number) =>
  isProd ? `//cdn.example.com/${name}/` : `//localhost:${devPort}`;

registerMicroApps([
  { name: 'order', entry: entryOf('order', 8081), container: '#subapp-container', activeRule: '/order' },
  { name: 'report', entry: entryOf('report', 8082), container: '#subapp-container', activeRule: '/report' },
]);

const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
const slowNetwork = Boolean(conn?.saveData) || /2g|3g/.test(conn?.effectiveType ?? '');

start({
  sandbox: true,
  // 名称与注册一致；弱网下不预取
  prefetch: slowNetwork ? false : ['order'],
});
```
