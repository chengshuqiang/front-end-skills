---
skill: qiankun
title: sandbox
category: 沙箱与样式隔离
names: [sandbox]
summary: 控制是否为子应用创建 JS 沙箱，隔离其对 window 与 document 的全局读写
---

# `sandbox`

> 返回目录：[index.md](../index.md)

## 用途

`sandbox` 决定 qiankun 是否为子应用创建 JS 沙箱。开启后子应用脚本运行在代理过的 `window` 上，挂到 `window` 的变量、对 `document` 注册的监听都记在子应用自己的作用域里，卸载时统一回收。它解决的是「多个子应用共用同一份浏览器全局对象，变量互相覆盖、监听重复触发」的问题。

## 何时使用 / 何时不用

- 用：
  - 默认场景，所有被基座加载的子应用都应开启。
  - 需要在同一份配置里顺带指定样式隔离策略（`strictStyleIsolation` / `experimentalStyleIsolation`）。
  - 排障时确认某个异常是否由沙箱代理引起。
- 不用：
  - 单个应用与 SDK 明确不兼容、且无法用 `excludeAssetFilter` 局部排除时，可只对该应用关闭，并自行保证全局变量不冲突。
  - 全局关闭沙箱不属于正常配置，会同时失去变量隔离与监听回收。
  - 纯静态页面或整体 iframe 嵌入不需要 qiankun 沙箱，应直接换接入方式。

## 签名与参数

```ts
start({ sandbox: boolean | SandboxConfig })
loadMicroApp(app, { sandbox: boolean | SandboxConfig })

type SandboxConfig = {
  strictStyleIsolation?: boolean;        // Shadow DOM 隔离
  experimentalStyleIsolation?: boolean;  // 样式加容器前缀
};
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `sandbox` | `boolean` | 默认 `true`；`false` 表示不为该应用创建沙箱 |
| `strictStyleIsolation` | `boolean` | 默认 `false`，用 Shadow DOM 承载子应用，样式物理隔断 |
| `experimentalStyleIsolation` | `boolean` | 默认 `false`，给子应用样式规则加容器前缀 |
| 隔离范围 | — | 只覆盖经 `window` / `document` 的全局读写，不隔离 CSS 优先级、iframe、Worker 与原型链修改 |
| 生效时机 | — | 加载时创建、卸载时按快照恢复，运行期不可切换 |

配置项无返回值；副作用是改写子应用运行时的全局对象，配置冲突时表现为 `xxx is not defined` 或原生 API 行为异常。

## 使用规范

1. 默认保持开启，不要为排障长期关闭；关闭后全局变量与 `document` 监听会真实互相影响。
2. 只对确认冲突的单个应用关闭（`loadMicroApp` 的 configuration 里配），不要改全局默认。
3. 关闭沙箱的应用必须自行保证：不往 `window` 挂业务变量、卸载时清掉全部监听与定时器、公共依赖通过 external 共享。
4. 沙箱保护不到闭包变量、模块级单例与原型链扩展，业务状态放模块作用域，禁止给 `window`、`document`、原型挂业务对象。
5. 子应用给 `window` / `document` 注册的监听应在 `unmount` 显式移除，不要完全依赖沙箱回收，长驻微件尤其如此。
6. 组件库双实例、React hooks 报错的根因是依赖重复打包，应做 external，而不是关沙箱。
7. 白屏排查顺序：先确认沙箱是否被关闭，再看 `excludeAssetFilter` 是否误伤，最后才临时关沙箱验证。

## 反例

```ts
// 错误：为绕开单个 SDK 的报错，把全局沙箱关掉，其它子应用一起失去隔离
start({ sandbox: false });
```

```ts
// 错误：关闭沙箱后仍往 window 挂业务变量，切回应用时数据串味
window.orderCache = list;
```

## 示例

```ts
// 基座：默认开启沙箱，样式隔离按需配置
import { loadMicroApp, registerMicroApps, start } from 'qiankun';

registerMicroApps([
  { name: 'order', entry: '//cdn.example.com/order/', container: '#subapp-container', activeRule: '/order' },
]);

start({ sandbox: { experimentalStyleIsolation: true } }); // 样式加容器前缀

// 个别应用与沙箱冲突时，只对该实例关闭，并自行保证全局不冲突
export async function openLegacyWidget() {
  const app = loadMicroApp(
    { name: 'legacy-widget', entry: '//cdn.example.com/legacy/', container: '#widget-container' },
    { sandbox: false, singular: false } // 仅此实例
  );
  await app.mount();
}
```
