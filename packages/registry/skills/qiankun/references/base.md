---
skill: qiankun
title: base
category: 路由与资源路径
names: [base]
summary: 子应用路由器的 history base，必须与 activeRule 和部署目录同前缀
---

# `base`

> 返回目录：[index.md](../index.md)

## 用途

`base` 是子应用内部路由器（vue-router 的 `createWebHistory(base)`、react-router 的 `basename`）的路径基址。子应用被基座挂载后，浏览器地址仍然是基座域名下的完整路径（如 `/order/detail/1`），`base` 负责把这段路径裁掉前缀再交给子应用路由解析。它与基座注册项里的 `activeRule` 是一对，前者决定「怎么解析」，后者决定「什么时候激活」。

## 何时使用 / 何时不用

- 用：
  - 子应用使用 history 路由并被基座按前缀挂载时，必须显式设置 `base`。
  - 子应用需要既能被基座加载、又能独立运行时，按 `__POWERED_BY_QIANKUN__` 动态选择基址。
- 不用：
  - 子应用使用 hash 路由时没有 history base 概念，此时应在 `activeRule` 里用函数判断 hash。
  - 子应用是弹窗式微件、不参与地址栏路由时，不要为了「对齐」硬塞一个 base。

## 签名与参数

```ts
// vue-router 4
createRouter({ history: createWebHistory(base), routes });
// react-router 6
<BrowserRouter basename={base} />
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `base` | `string` | 部署前缀，如 `/order`；不带域名、不带末尾斜杠 |
| 独立运行值 | `string` | 本地单跑时通常为 `/`，或用 devServer 的 publicPath |
| 与 `activeRule` 的关系 | — | 必须是同一个前缀，否则子应用内部路径解析错位 |
| hash 模式 | — | `createWebHashHistory()` 无 base，不适用本项 |

无返回值；副作用是子应用所有 `router.push` 生成的地址都会自动带上该前缀。

## 使用规范

1. `base` 与 `activeRule`、部署目录（nginx / CDN 目录）三处前缀必须完全一致。
2. 独立运行时不能把 `base` 写死成子路径，否则本地 `dev` 打开根路径即 404，用 `__POWERED_BY_QIANKUN__` 分支处理。
3. `base` 不带末尾斜杠、不带协议和域名，只写路径前缀。
4. 修改 `base` 后要全局搜索子应用里写死的绝对跳转地址（`location.href = '/order/...'`），一并改掉。
5. history 模式下子应用必须能被直接刷新：nginx 需要把子应用前缀下的未命中请求 fallback 到子应用自己的 `index.html`。
6. 不要在 `mount` 里重复创建 router 实例，否则会出现多份 history 监听与重复导航。
7. 不要用 hash 路由又依赖 `activeRule` 的字符串前缀匹配，两者判定对象不同。

## 反例

```ts
// 错误：base 写死子路径，子应用单独启动时访问 / 直接白屏
const router = createRouter({ history: createWebHistory('/order'), routes });
```

```ts
// 错误：base 与注册时的 activeRule 不一致，切换后子应用内部跳转 404
createWebHistory('/order');           // 子应用
activeRule: '/console/order';         // 基座
```

## 示例

```ts
// 子应用 router/index.ts
import { createRouter, createWebHistory } from 'vue-router';

// 被基座加载时用部署前缀，独立运行时用根路径
const base = window.__POWERED_BY_QIANKUN__ ? '/order' : '/';

export const router = createRouter({
  history: createWebHistory(base),
  routes: [
    { path: '/', component: () => import('../views/List.vue') },
    { path: '/detail/:id', component: () => import('../views/Detail.vue') },
  ],
});

// 子应用内部跳转写法保持相对 base，不要把前缀写进 path
export function goDetail(id: string) {
  router.push({ path: `/detail/${id}` }); // 实际地址为 /order/detail/1
}
```
