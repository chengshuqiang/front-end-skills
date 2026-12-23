---
skill: qiankun
title: excludeAssetFilter
category: 沙箱与样式隔离
names: [excludeAssetFilter]
summary: 让指定第三方脚本跳过沙箱代理直接在真实 window 上执行，用于沙箱不兼容的 SDK
---

# `excludeAssetFilter`

> 返回目录：[index.md](../index.md)

## 用途

`excludeAssetFilter` 是框架运行时配置里的过滤函数，返回 `true` 的脚本不经过 qiankun 沙箱代理，直接在真实 `window` 上执行。它专门解决「地图、支付、埋点这类第三方 SDK 依赖原生 `window` 或自建通信，被沙箱代理后报错」的问题，代价是这部分脚本失去隔离。

## 何时使用 / 何时不用

- 用：
  - SDK 明确依赖原生 `window`（地图 SDK、部分支付控件），开沙箱后报 `xxx is not defined` 或行为异常。
  - SDK 通过 `document.write`、自建 iframe 或 `postMessage` 通信，与沙箱代理冲突。
  - 排障时临时验证「问题是否由沙箱引起」。
- 不用：
  - 业务自己的脚本不要排除，业务代码必须运行在沙箱内。
  - 与沙箱共存的普通类库（dayjs、图表库、请求库）不需要排除。
  - 不要用宽匹配图省事，那等于关闭沙箱；需要整应用关沙箱时显式配置 `sandbox: false` 并评估风险。

## 签名与参数

```ts
start({ excludeAssetFilter: (assetUrl: string) => boolean })
loadMicroApp(app, { excludeAssetFilter: (assetUrl: string) => boolean })
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `excludeAssetFilter` | `(assetUrl: string) => boolean` | 不传则不过滤；返回 `true` 表示该资源不被沙箱接管 |
| `assetUrl` | `string` | 待执行资源地址，通常已被补全为绝对地址，可能带哈希 |
| 作用范围 | — | 只影响动态加载的脚本与样式，子应用 HTML 与入口主脚本不受影响 |
| 配置位置 | — | 属于框架运行时配置，随 `start` 或 `loadMicroApp` 的 configuration 传入，能否嵌在 `sandbox` 内以安装版本为准 |

无返回值；副作用是被排除的脚本在真实 `window` 上执行，其挂载的全局变量与副作用不再随卸载被沙箱回收。

## 使用规范

1. 只在有明确沙箱不兼容证据时使用，并在配置旁写清「哪个 SDK、什么报错、为什么必须排除」，防止后来者扩大范围。
2. 匹配必须收窄到完整文件名或路径片段，禁止 `url.includes('.js')`、域名级匹配这类宽规则。
3. 排除后脚本运行在真实 `window` 上，其全局变量（如 `window.BMap`）在所有应用间共享，两个应用引入不同版本会互相覆盖。
4. 同一 SDK 优先由基座统一提供并 external，或收敛到一个子应用内引入，减少排除点。
5. 被排除脚本的定时器、事件监听、DOM 残留不会随卸载回收，必须在子应用 `unmount` 里自行清理。
6. 开发与生产的资源地址不同（devServer 路径 vs 带哈希的 CDN 路径），匹配逻辑要同时覆盖，否则只在线上复现。
7. 同一应用已经 `sandbox: false` 时该配置没有意义，不要叠加。

## 反例

```ts
// 错误：匹配过宽，所有脚本都被排除，等价于关闭沙箱
start({ excludeAssetFilter: (url) => url.includes('.js') });
```

```ts
// 错误：只匹配开发环境路径，生产 CDN 带哈希后失效，线上仍然报错
start({ excludeAssetFilter: (url) => url.includes('localhost:8081/sdk/map.js') });
```

## 示例

```ts
// 基座 bootstrap.ts：只把地图 SDK 排除沙箱
import { registerMicroApps, start } from 'qiankun';

// 该 SDK 依赖原生 window.BMap 与 document.write，无法在沙箱内运行
const SDK_WITHOUT_SANDBOX = ['/sdk/bmap/2.0/bmap.js'];

registerMicroApps([
  {
    name: 'map-app',
    entry: import.meta.env.PROD ? '//cdn.example.com/map/' : '//localhost:8084',
    container: '#subapp-container',
    activeRule: '/map',
  },
]);

start({
  sandbox: { experimentalStyleIsolation: true },
  // 精确到文件路径，开发与生产地址都能命中
  excludeAssetFilter: (url) => SDK_WITHOUT_SANDBOX.some((path) => url.includes(path)),
});
```
