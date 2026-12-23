---
skill: qiankun
title: window.__POWERED_BY_QIANKUN__
category: 子应用契约与注入变量
names: [window.__POWERED_BY_QIANKUN__]
summary: 子应用判断是否被基座加载，用于区分独立运行与微前端运行两条分支
---

# `window.__POWERED_BY_QIANKUN__`

> 返回目录：[index.md](../index.md)

## 用途

`window.__POWERED_BY_QIANKUN__` 是 qiankun 在加载子应用脚本时注入的全局标记：为 `true` 表示当前脚本由基座加载，为 `false`（或不存��）表示子应用独立运行。子应用靠它决定「自己渲染」还是「等 `mount` 驱动」，这是子应用既能独立开发又能被集成的关键分支。

## 何时使用 / 何时不用

- 用：
  - 子应用入口决定是否自行渲染：`if (!window.__POWERED_BY_QIANKUN__) { render(); }`。
  - `public-path` 判断是否读取注入的资源基址。
  - 路由 `base` 按运行方式动态选择（被集成时用部署前缀，独立运行时用 `/`）。
  - 调试期区分问题出在子应用自身还是集成链路。
- 不用：
  - 不要在模块顶层读取它来决定是否创建 router：注入发生在脚本执行阶段，模块顶层读取可能拿到 `undefined`。
  - 不要用它判断环境（开发/生产），应使用构建期环境变量。
  - 不要用它做业务权限或功能开关，它不是业务语义。

## 签名与参数

```ts
window.__POWERED_BY_QIANKUN__?: boolean
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| 类型 | `boolean \| undefined` | 被基座加载时为 `true`，独立运行时为 `undefined` |
| 注入时机 | — | 子应用脚本执行前由 qiankun 注入，晚于模块顶层求值 |
| 作用域 | — | 全局 `window` 属性，沙箱内取值即子应用上下文 |
| 可变性 | — | 不应由业务代码写入，只读使用 |

无返回值语义；读取它不产生副作用，但读取时机不对会得到 `undefined` 并走进错误分支。

## 使用规范

1. 判断统一用 `if (!window.__POWERED_BY_QIANKUN__)`，同时覆盖 `false` 与 `undefined` 两种情况。
2. 不要在模块顶层用它决定路由创建：把判断放进 `mount` 或渲染函数内，确保注入已完成。
3. 不要用它判断环境，环境判断用 `import.meta.env.PROD` 或构建变量。
4. 独立运行分支必须真实可用（能单独 `dev` 起来），这是排障与日常开发的前提，不要写成空分支。
5. 在 TypeScript 中为它补充 `Window` 声明，避免 `any` 断言散落各处。
6. 不要在子应用内反向给它赋值（如手动置 `true`），会破坏 `public-path` 与生命周期分支的判断。
7. `public-path` 判断要与入口渲染判断保持一致，避免出现「按独立运行渲染却按集成取资源基址」的错配。

## 反例

```ts
// 错误：模块顶层读取，注入尚未发生，拿到 undefined 后走了错误分支
const isMicro = window.__POWERED_BY_QIANKUN__;
export const router = createRouter({ history: createWebHistory(isMicro ? '/order' : '/') });
```

```ts
// 错误：用它判断生产环境
if (window.__POWERED_BY_QIANKUN__) {
  setupProdMonitor(); // 与是否被集成无关
}
```

## 示例

```ts
// 子应用：按运行方式选择路由基址与渲染入口
import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import { routes } from './routes';

type QiankunProps = { container?: HTMLElement; name?: string };

let app: ReturnType<typeof createApp> | null = null;

function render(props: QiankunProps = {}) {
  // 放在渲染函数内读取，确保注入已完成
  const base = window.__POWERED_BY_QIANKUN__ ? '/order' : '/';
  const router = createRouter({ history: createWebHistory(base), routes });

  app = createApp(App);
  app.use(router);
  const el = props.container ? props.container.querySelector('#app') : document.querySelector('#app');
  app.mount(el as Element);
}

export async function mount(props: QiankunProps) {
  render(props);
}

export async function unmount() {
  app?.unmount();
  app = null;
}

// 独立运行：自行渲染，便于本地开发与排障
if (!window.__POWERED_BY_QIANKUN__) {
  render();
}
```
