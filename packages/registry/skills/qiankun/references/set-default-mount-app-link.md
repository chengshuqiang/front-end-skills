---
skill: qiankun
title: setDefaultMountApp(link)
category: 异常与工具 API
names: [setDefaultMountApp(link)]
summary: 指定访问基座根路径时默认跳转的子应用路由，避免根路径白屏
---

# `setDefaultMountApp(link)`

> 返回目录：[index.md](../index.md)

## 用途

`setDefaultMountApp` 让基座在访问根路径（或没有命中任何 `activeRule` 的路径）时自动跳到指定子应用的路由。它解决的是微前端最常见的首屏体验问题：基座本身没有业务页面，用户直接打开域名根路径时没有任何 `activeRule` 命中，于是看到空白页。

## 何时使用 / 何时不用

- 用：
  - 用户通常直接访问根域名，且默认落点固定（如默认进订单模块）。
  - 基座不做自己的首页，只作为容器时。
  - 需要在新用户第一次进入时给出明确落点。
- 不用：
  - 基座自己有首页（`/` 由基座渲染）时不要使用，会造成根路径被抢占跳走。
  - 已经有业务路由守卫处理根路径重定向时不要重复设置，两处同时跳转会形成竞争。
  - 需要按权限动态决定默认落点（不同角色不同首页）时，用业务路由守卫更合适。

## 签名与参数

```ts
setDefaultMountApp(defaultAppLink: string): void
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `defaultAppLink` | `string` | 必填，默认跳转的目标路径，通常是某子应用前缀，如 `/order` |
| 生效条件 | — | 访问基座根路径或未被任何 `activeRule` 命中时跳转 |
| 跳转方式 | — | 使用 history 跳转，不会整页刷新 |
| 返回值 | — | 无返回值（`void`） |

副作用是改变浏览器地址并触发一次路由匹配与子应用挂载，因此该路径必须能被某个 `activeRule` 命中。

## 使用规范

1. 必须在 `start` 之前调用，`start` 之后设置不会对已进行的首次匹配生效。
2. 目标路径必须与某个已注册子应用的 `activeRule` 一致，否则跳过去仍然没有应用命中。
3. 不要在目标路径上再叠加一次业务重定向，容易形成回环；至少要保证跳转链条单向终止。
4. 默认落点要考虑权限：无权限的默认页会立刻跳到 403 或空页，体验比空白首页更差。
5. 部署在二级目录时路径要带上级目录（`/console/order`），与 `activeRule` 保持一致。
6. 只在基座没有自有首页时使用；基座有首页时应把首页路由排除在子应用前缀之外。
7. 排查「根路径一闪而过」时检查是否有第二个重定向逻辑在抢同一个入口。

## 反例

```ts
// 错误：目标路径没有对应的 activeRule，跳过去仍是一片空白
setDefaultMountApp('/dashboard'); // 没有任何子应用注册 /dashboard
```

```ts
// 错误：在 start 之后设置，首次匹配已完成，默认跳转不生效
start();
setDefaultMountApp('/order');
```

## 示例

```ts
// 基座：根路径默认落到有权限的第一个应用
import { registerMicroApps, setDefaultMountApp, start } from 'qiankun';

const apps = [
  { name: 'order', entry: '//cdn.example.com/order/', container: '#subapp-container', activeRule: '/order' },
  { name: 'report', entry: '//cdn.example.com/report/', container: '#subapp-container', activeRule: '/report' },
];

registerMicroApps(apps);

// 目标路径必须落在某个 activeRule 内，且 start 之前设置
const permitted = apps.find((app) => hasPermission(app.name));
if (permitted) {
  setDefaultMountApp(permitted.activeRule);
}

start();
```
