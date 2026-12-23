---
skill: qiankun
title: start(opts?)
category: 注册与启动
names: [start(opts?)]
summary: 启动 qiankun 路由监听与沙箱，全应用只调用一次且必须在注册之后
---

# `start(opts?)`

> 返回目录：[index.md](../index.md)

## 用途

`start` 开启 qiankun 的路由监听，让已注册的子应用在 `activeRule` 命中时被加载与挂载。它同时接收全局运行参数：预加载策略、JS 沙箱、单实例约束、资源排除规则。调用它之后基座才真正开始「按 URL 分发子应用」，因此它是一次性的运行开关。

## 何时使用 / 何时不用

- 用：
  - 路由式接入完成 `registerMicroApps` 之后，立即调用一次。
  - 需要全局统一开启沙箱、指定预加载策略、限制同时挂载数量时。
  - 需要覆盖默认的样式隔离或资源排除行为时。
- 不用：
  - 不要在子应用里调用 `start`，子应用只需导出生命周期。
  - 不要为了「刷新」而重复调用 `start`，重复调用会生成多套沙箱与路由监听。
  - 纯 `loadMicroApp` 手动挂载场景不需要 `start`，手动挂载不依赖路由监听。

## 签名与参数

```ts
start(opts?: StartOpts): void
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `sandbox` | `boolean \| { strictStyleIsolation?, experimentalStyleIsolation? }` | 默认开启 JS 沙箱，可传对象细化样式隔离 |
| `prefetch` | `boolean \| 'all' \| string[] \| (apps) => ...` | 默认关闭，`'all'` 预取全部，也可给应用名数组 |
| `singular` | `boolean \| ((app) => boolean)` | 默认 `true`，同一时间只挂载一个子应用 |
| `excludeAssetFilter` | `(assetUrl: string) => boolean` | 返回 `true` 的脚本不进入沙箱执行 |
| `urlRerouteOnly` | `boolean` | 是否只在 URL 变化时重路由，默认 `false`，具体以安装版本为准 |

无返回值（`void`）；副作用是启动路由监听、初始化沙箱，并按 `activeRule` 对当前 URL 立即触发一次匹配挂载。

## 使用规范

1. 必须在 `registerMicroApps` 之后调用，否则注册表为空，`start` 不会挂载任何应用。
2. 全应用只调用一次：重复 `start` 会出现多个沙箱实例、重复路由监听与重复挂载。
3. `start` 后会立即按当前 URL 求值一次 `activeRule`，因此容器节点必须在此之前渲染完成。
4. 新增子应用时只调用 `registerMicroApps` 追加并让 qiankun 重新匹配，不要靠二次 `start` 生效。
5. 子应用侧禁止调用 `start`，子应用只负责导出 `bootstrap` / `mount` / `unmount`。
6. `singular: false` 会让多个命中的子应用并存，必须同时确认容器、样式与通信都能承受。
7. 生产环境建议保持默认沙箱开启，只有在第三方 SDK 明确与沙箱冲突时才用 `excludeAssetFilter` 局部排除。

## 反例

```ts
// 错误：先 start 再注册，首个路由不挂载；随后又 start 一次，沙箱翻倍
start({ sandbox: true });
registerMicroApps(apps);
start({ sandbox: true });
```

```ts
// 错误：在子应用的 mount 里调用 start，造成递归加载与实例爆炸
export async function mount() {
  start(); // 子应用不应启动基座
}
```

## 示例

```ts
// 基座 bootstrap.ts：注册一次、启动一次
import { registerMicroApps, start } from 'qiankun';

export function setupMicroFrontend() {
  registerMicroApps([
    {
      name: 'order-app',
      entry: import.meta.env.PROD ? '//cdn.example.com/order/' : '//localhost:8081',
      container: '#subapp-container',
      activeRule: '/order',
    },
    {
      name: 'report-app',
      entry: import.meta.env.PROD ? '//cdn.example.com/report/' : '//localhost:8082',
      container: '#subapp-container',
      activeRule: '/report',
    },
  ]);

  // 全局只调用一次
  start({
    sandbox: { experimentalStyleIsolation: true }, // 样式加前缀，避免污染基座
    prefetch: ['order-app'],                      // 只预取高频应用
    singular: true,                               // 同一时间一个实例
    // 地图 SDK 与沙箱冲突时按 URL 精确排除，不要放宽为整站
    excludeAssetFilter: (url) => url.includes('/sdk/map-sdk.js'),
  });
}
```
