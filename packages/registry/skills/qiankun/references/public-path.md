---
skill: qiankun
title: publicPath
category: 路由与资源路径
names: [publicPath]
summary: 子应用资源基址，运行时指向 CDN 或 devServer 根，决定 chunk 从哪加载
---

# `publicPath`

> 返回目录：[index.md](../index.md)

## 用途

`publicPath` 是子应用构建产物的资源基址，决定异步 chunk、图片、字体从哪里加载。子应用被基座加载时，页面地址是基座域名，webpack 若按相对路径推断基址就会去基座目录下找子应用资源，结果全是 404 白屏。因此子应用必须在入口最早处用 webpack 运行时变量 `__webpack_public_path__` 动态设置它。

## 何时使用 / 何时不用

- 用：
  - 子应用使用 webpack 且被 qiankun 加载，必须设置运行时 `publicPath`。
  - 子应用有异步 chunk、动态 `import()`、图片或字体资源时，必须设置。
  - 同一份产物要同时支持 CDN 与本地 devServer 时，用注入变量动态取值。
- 不用：
  - 构建期已经把 `output.publicPath` 固定为正确 CDN 绝对地址、且不需要多环境复用时，可不做运行时改写。
  - 子应用完全内联、无外部资源（极少数页面）时无需处理，但实际项目很少成立。

## 签名与参数

```ts
// 子应用 public-path.ts，必须是入口第一条 import
if (window.__POWERED_BY_QIANKUN__) {
  __webpack_public_path__ = window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;
}
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `__webpack_public_path__` | `string` | webpack 运行时变量，赋值即改写资源基址 |
| 生产取值 | `string` | CDN 绝对地址（含子应用目录，末尾带斜杠） |
| 开发取值 | `string` | devServer 根地址，如 `http://localhost:8081/` |
| `output.publicPath` | `string` | 构建期默认值，运行时会被上面的赋值覆盖 |
| Vite 子应用 | `base` | 在 `vite.config` 配 `base`，或由 `vite-plugin-qiankun` 处理，机制不同 |

无返回值；副作用是后续所有资源加载地址都被改写，赋值必须早于任何异步 chunk 请求。

## 使用规范

1. `public-path` 文件必须是子应用入口的第一条 import，晚于其它模块就会出现首批资源用错基址。
2. 注入变量在独立运行时不存在，必须用 `__POWERED_BY_QIANKUN__` 或可选链兜底，禁止直接赋值导致 `undefined` 拼接。
3. 注入值已包含子应用目录前缀，不要再手动拼一次应用名，否则变成 `/order/order/`。
4. 值必须保留末尾斜杠，否则最后一个路径段会被吃掉。
5. 禁止用 `../` 这类相对路径作为基址，基座与子应用的目录层级关系不可控。
6. 图片、字体等 webpack 不托管、写在模板里的资源，同样要用注入变量拼地址，不要写死相对路径。
7. 切换 CDN 域名时，灰度期间新旧产物要同时可访问，避免已加载页面去请求已下线的 chunk。

## 反例

```ts
// 错误：没有 __POWERED_BY_QIANKUN__ 判断，独立运行时 publicPath 变成 undefined
__webpack_public_path__ = window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;
```

```ts
// 错误：public-path 不在第一行 import，首批 chunk 已按错误基址请求
import App from './App';
import './public-path';
```

## 示例

```ts
// 子应用 src/public-path.ts
if (window.__POWERED_BY_QIANKUN__) {
  // 注入值形如 https://cdn.example.com/order/，已含子应用目录
  __webpack_public_path__ = window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;
}

// 子应用 src/main.ts 的第一行
import './public-path';
import { createApp } from 'vue';
import App from './App.vue';

// 非 webpack 托管的静态资源也要按同一基址拼接
export function assetUrl(path: string) {
  const base = window.__POWERED_BY_QIANKUN__
    ? window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__
    : '/';
  return `${base}${path.replace(/^\//, '')}`;
}
```
