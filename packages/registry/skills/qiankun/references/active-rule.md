---
skill: qiankun
title: activeRule
category: 路由与资源路径
names: [activeRule]
summary: 基座判定当前 URL 激活哪个子应用的路由匹配规则，字符串前缀或函数
---

# `activeRule`

> 返回目录：[index.md](../index.md)

## 用途

`activeRule` 是 `registerMicroApps` 注册项里决定「当前 URL 该激活哪个子应用」的判定规则。基座监听路由变化后对每个子应用逐个求值，命中即加载并挂载，不再命中则卸载。它把浏览器地址和子应用实例绑定在一起，是路由式微前端最核心的一处契约。

## 何时使用 / 何时不用

- 用：
  - 子应用按一级路由前缀划分（`/order`、`/user`、`/report`）时，用字符串前缀最省事。
  - 多个子应用前缀互相包含（`/order` 与 `/order-detail`）时，用函数做精确判定。
  - 子应用使用 hash 路由时，字符串前缀只比较 pathname，必须改用函数读 `location.hash`。
- 不用：
  - 弹窗、侧边微件、非路由页面，改用 `loadMicroApp` 手动挂载，不写 `activeRule`。
  - 同一屏幕并列渲染多个子应用时，别把 `activeRule` 当布局开关，用 `loadMicroApp` 分别管理实例。

## 签名与参数

```ts
activeRule: string | ((location: Location) => boolean)
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `activeRule` | `string` | 前缀字符串，qiankun 用 pathname 的 `startsWith` 判定，必填无默认值 |
| `activeRule` | `(location) => boolean` | 返回 `true` 激活，入参形如 `window.location` |
| 匹配范围 | — | 字符串形式只比较 `pathname`，`search` 与 `hash` 不参与 |
| 大小写 | — | 区分大小写，需与部署目录写法一致 |

无返回值；副作用是触发子应用的加载、挂载与卸载，切换时先 `unmount` 旧应用再 `mount` 新应用。

## 使用规范

1. `activeRule`、子应用 router 的 `base`、部署目录三处必须是同一个前缀，缺一处就是白屏或 404。
2. 禁止使用 `/` 或过短前缀（如 `/a`），否则会抢走其它子应用以及基座自身的路由。
3. 前缀互相包含时必须用函数精确匹配，`startsWith` 无法区分 `/order` 与 `/order-detail`。
4. hash 路由子应用的 `activeRule` 只能写函数，自行判断 `location.hash`。
5. 应用内跳转由子应用自己的 router 完成，不要试图通过改写 `activeRule` 表达式来驱动页面跳转。
6. 基座部署在二级目录（如 `/console/`）时前缀要带上级目录，否则刷新后匹配不到。
7. 与 `singular: false` 同时使用时，多个 `activeRule` 命中会让子应用并存，需确认布局与样式能承受。

## 反例

```ts
// 错误：前缀过宽，/user、/report 都会命中 order，页面同时挂载两个子应用
registerMicroApps([
  { name: 'order', entry: '//cdn.example.com/order/', container: '#sub', activeRule: '/' },
  { name: 'user', entry: '//cdn.example.com/user/', container: '#sub', activeRule: '/user' },
]);
```

```ts
// 错误：/order-detail 也会被 /order 命中，长前缀必须优先或用函数
{ name: 'order', entry: '//cdn.example.com/order/', container: '#sub', activeRule: '/order' }
```

## 示例

```ts
// 基座：前缀划分与函数精确匹配混用
registerMicroApps([
  {
    name: 'order',
    entry: '//cdn.example.com/order/',
    container: '#subapp-container',
    activeRule: '/console/order', // 与子应用 router base、部署目录一致
  },
  {
    name: 'order-detail',
    entry: '//cdn.example.com/order-detail/',
    container: '#subapp-container',
    // 长前缀优先，避免被 /console/order 抢走
    activeRule: (location) => location.pathname.startsWith('/console/order-detail'),
  },
  {
    name: 'legacy-hash-app',
    entry: '//cdn.example.com/legacy/',
    container: '#subapp-container',
    // hash 路由必须自己判断
    activeRule: (location) => location.hash.startsWith('#/legacy'),
  },
]);
```
