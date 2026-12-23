---
skill: qiankun
title: entry
category: 路由与资源路径
names: [entry]
summary: 子应用入口 HTML 的绝对地址，开发指 devServer、生产指 CDN 目录
---

# `entry`

> 返回目录：[index.md](../index.md)

## 用途

`entry` 是子应用入口 HTML 的地址。qiankun 在激活子应用时先 `fetch` 这个地址拿到 HTML，解析出 `<script>` / `<link>` 后注入并执行，因此 `entry` 指向的必须是 HTML 而不是 JS bundle。它同时决定了资源相对路径的解析基准，配错就是白屏或 404。

## 何时使用 / 何时不用

- 用：
  - 路由式接入（`registerMicroApps`）与手动接入（`loadMicroApp`）都必须提供 `entry`。
  - 开发环境指向子应用 devServer（如 `//localhost:8081`），生产指向 CDN 目录（如 `//cdn.example.com/order/`）。
- 不用：
  - 不要用 `entry` 传 JS 文件地址，qiankun 不做 bundle 直连加载。
  - 子应用与基座同仓库同构建产物、同域部署时，仍要写完整绝对地址，不要省成相对路径。

## 签名与参数

```ts
entry: string
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `entry` | `string` | 必填，子应用 HTML 的绝对地址 |
| 协议相对写法 | `string` | 以 `//` 开头可跟随基座页面的 http / https |
| 目录写法 | `string` | 以 `/` 结尾表示目录，qiankun 会补齐 `index.html` 的解析基准 |
| 环境切换 | `string` | 用环境变量区分开发与生产，不要写死 |

无返回值；副作用是触发一次 HTML 拉取与脚本解析，结果会被 qiankun 缓存，运行期修改该字段不会自动重新拉取。

## 使用规范

1. 禁止写相对路径（`./order/`、`order/`），相对路径会以基座域名为基准解析，必然 404。
2. `entry` 必须指向 HTML 入口，且该 HTML 内的资源路径应交给 `publicPath` / `__INJECTED_PUBLIC_PATH_BY_QIANKUN__` 处理。
3. 子应用 devServer 与生产 CDN 都必须开放跨域，否则 HTML 拉取阶段就被浏览器拦截。
4. 开发用 `//localhost:8081` 这类协议相对地址，避免 https 基座加载 http 资源产生混合内容告警。
5. `entry` 变更后需要重新注册（或重新 `loadMicroApp`），直接改已注册对象的字段不会生效。
6. 多环境用构建期环境变量注入，禁止在源码里留生产 CDN 地址被带到开发环境。
7. 同一 `entry` 不要重复请求，重复拉取会拖慢切换并被缓存命中，排查时注意区分是否命中缓存。

## 反例

```ts
// 错误：相对路径以基座域名为基准解析，拉到基座自己的 index.html
registerMicroApps([{ name: 'order', entry: './order/', container: '#sub', activeRule: '/order' }]);
```

```ts
// 错误：entry 指向 JS bundle，qiankun 解析不到生命周期
{ name: 'order', entry: '//cdn.example.com/order/main.js', container: '#sub', activeRule: '/order' }
```

## 示例

```ts
// 基座：按环境切换 entry，统一协议相对写法
const isProd = import.meta.env.PROD;

const apps = [
  {
    name: 'order',
    entry: isProd ? '//cdn.example.com/order/' : '//localhost:8081',
    container: '#subapp-container',
    activeRule: '/order',
  },
  {
    name: 'user',
    entry: isProd ? '//cdn.example.com/user/' : '//localhost:8082',
    container: '#subapp-container',
    activeRule: '/user',
  },
];

registerMicroApps(apps);
start();
```
