---
skill: qiankun
title: devServer CORS
category: 路由与资源路径
names: [devServer CORS]
summary: 子应用开发服务器与生产 CDN 必须开放跨域，否则基座拉不到子应用 HTML
---

# `devServer CORS`

> 返回目录：[index.md](../index.md)

## 用途

qiankun 用 `fetch` 拉取子应用 `entry` 指向的 HTML，再把脚本以跨域方式执行，这在整个加载链路里都是跨域请求。开发期基座与子应用端口不同即跨域，必须在子应用开发服务器上放开 CORS；生产期 CDN 同样要允许基座域名跨域，否则表现为「基座控制台报 CORS policy，子应用不出现且无业务报错」。

## 何时使用 / 何时不用

- 用：
  - 子应用本地 `dev` 与基座不同端口，必须配置；这是接入第一步就该配的项。
  - 生产 CDN 由其他团队维护时，要在联调前确认响应头允许基座域名。
  - 子应用需要带 Cookie 请求时，还要确认 `Access-Control-Allow-Credentials` 与具体域名。
- 不用：
  - 不要用基座代理（proxy）来「绕开」跨域，代理会改变资源基址推导，导致脚本与样式地址错乱。
  - 不要在只需要开放单一响应头的场景下随意加 `*` 加 credentials 的组合，浏览器会直接拒绝。

## 签名与参数

```ts
// webpack-dev-server
devServer: { headers: { 'Access-Control-Allow-Origin': '*' } }
// vite
server: { cors: true, origin: 'http://localhost:8082' }
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `headers['Access-Control-Allow-Origin']` | `string` | webpack-dev-server 下放开跨域，开发期用 `*` |
| `server.cors`（Vite） | `boolean` | 设为 `true` 时 Vite 自动返回跨域响应头 |
| `server.origin`（Vite） | `string` | 生成资源绝对地址用，需写成子应用自己的 devServer 地址 |
| CDN 响应头 | `string` | 生产至少要允许基座域名，或返回 `*` |

无返回值；副作用是放开跨域后任意来源可读取子应用产物，仅限开发与内网可信环境。

## 使用规范

1. 缺少 CORS 的典型表现是控制台报 `blocked by CORS policy` 且网络面板中 HTML 请求失败，先查这里再查 `entry`。
2. 生产 CDN 也要配置，不能只在开发环境放开，很多白屏是上线后才暴露的。
3. 需要携带凭证时禁止用 `*`，必须回写具体来源并加 `Access-Control-Allow-Credentials: true`。
4. Vite 子应用要同时配置 `server.cors` 与 `server.origin`，只配 `cors` 会出现资源地址推导为基座域名的问题。
5. 开发服务器不要只监听 IPv6 或仅绑定一个地址，基座用 `localhost` 与 `127.0.0.1` 混用会额外触发跨域。
6. 不要用基座侧代理规避，`entry` 的地址与资源基址必须能让浏览器直接访问。
7. 联调前用浏览器直接打开 `entry` 地址确认可访问，避免把网络不可达误判为 CORS。

## 反例

```ts
// 错误：devServer 没配任何跨域头，基座拉取子应用 HTML 直接失败
module.exports = { devServer: { port: 8081 } };
```

```ts
// 错误：带凭证却回写通配符，浏览器拒绝
devServer: { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Credentials': 'true' } }
```

## 示例

```ts
// 子应用 webpack.config.js（开发环境）
module.exports = {
  devServer: {
    port: 8081,
    headers: {
      // 基座与本应用不同端口，必须放开
      'Access-Control-Allow-Origin': '*',
    },
  },
};

// 子应用 vite.config.ts（Vite 子应用）
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 8082,
    cors: true,                          // 放开跨域
    origin: 'http://localhost:8082',     // 资源绝对地址按本应用推导
  },
});
```
