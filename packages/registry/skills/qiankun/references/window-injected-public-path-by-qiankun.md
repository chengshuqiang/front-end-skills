---
skill: qiankun
title: window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__
category: 子应用契约与注入变量
names: [window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__]
summary: qiankun 注入的子应用资源基址，用于拼接 chunk、图片与字体地址
---

# `window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__`

> 返回目录：[index.md](../index.md)

## 用途

`window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__` 是 qiankun 根据子应用 `entry` 推导出的资源基址（形如 `https://cdn.example.com/order/`）。子应用把它赋给 webpack 的运行时变量 `__webpack_public_path__`，异步 chunk、图片、字体才能从子应用自己目录加载。不处理它，就是最典型的「子应用白屏 + 一批 chunk 404」。

## 何时使用 / 何时不用

- 用：
  - 子应用使用 webpack 且有异步 chunk、懒加载路由时，必须读取它。
  - 模板里写死的图片、字体、视频地址需要用同一基址拼接时。
  - 需要在运行时确认子应用资源实际从哪个目录加载（排障）。
- 不用：
  - 子应用已把 `output.publicPath` 固化为正确的 CDN 绝对地址且不需要多环境复用时，可以不叠加。
  - 独立运行场景不存在该变量，不要无条件读取。
  - Vite 子应用的资源基址由 `base` 与插件处理，不要强行套用 webpack 的用法。

## 签名与参数

```ts
window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__?: string
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| 类型 | `string \| undefined` | 被基座加载时为 `entry` 的目录形式，末尾带斜杠 |
| 缺省情况 | — | 独立运行或未注入时为 `undefined`，使用前必须判空 |
| 典型用途 | — | 赋值给 `__webpack_public_path__`，或拼接静态资源地址 |
| 与 `output.publicPath` 关系 | — | 运行时赋值会覆盖构建期配置，二者叠加而非互相替代 |

无返回值语义；读取不产生副作用，但赋值给 `__webpack_public_path__` 会改变后续所有资源请求地址。

## 使用规范

1. 必须在入口第一行 import `public-path` 文件，保证首批异步 chunk 就用上正确基址。
2. 赋值前必须判空（`__POWERED_BY_QIANKUN__` 或可选链），否则会得到字符串 `undefined` 拼出的非法地址。
3. 注入值已包含子应用目录，不要再拼一次应用名，也不要重复拼前缀。
4. 保留末尾斜杠，缺失会导致最后一个路径段被相对路径规则吃掉。
5. 非 webpack 托管的静态资源（写在模板里的图片）用同一变量拼接，禁止写 `../assets/...`。
6. 不要在应用运行期反复改写它，资源基址应在启动时确定一次。
7. 排查 404 时先打印该变量的实际值，再对比 CDN 目录结构，能快速区分是注入问题还是产物路径问题。

## 反例

```ts
// 错误：无条件赋值，独立运行时 publicPath 变成 "undefined"
__webpack_public_path__ = window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;
```

```ts
// 错误：注入值已含 /order/，再拼一次应用名导致 /order/order/
const img = `${window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__}order/logo.png`;
```

## 示例

```ts
// 子应用 src/public-path.ts（入口第一条 import）
if (window.__POWERED_BY_QIANKUN__) {
  // 形如 https://cdn.example.com/order/，已含子应用目录与末尾斜杠
  __webpack_public_path__ = window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;
}

// 子应用 src/utils/asset.ts：统一拼接静态资源
export function assetUrl(path: string) {
  const base = window.__POWERED_BY_QIANKUN__
    ? window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__ ?? ''
    : '/';
  // 去掉开头斜杠，避免出现双斜杠
  return `${base}${path.replace(/^\//, '')}`;
}

// 使用
const logo = assetUrl('assets/logo.png');

// src/main.ts 第一行
// import './public-path';
```
