---
skill: qiankun
title: beforeMount
category: 生命周期钩子
names: [beforeMount]
summary: 子应用挂载前触发，用于开基座级 loading 与补写 props 附加数据
---

# `beforeMount`

> 返回目录：[index.md](../index.md)

## 用途

`beforeMount` 在子应用 `mount` 生命周期被调用之前触发，此时资源已加载完成、容器已就绪，但子应用 DOM 还没渲染。它是基座展示 loading 与在最后一刻补写 `props` 的最佳时机，也常用于标记「即将进入某模块」的埋点。

## 何时使用 / 何时不用

- 用：
  - 在子应用渲染前显示基座级 loading 骨架或进度条，避免空白闪烁。
  - 需要按当前路由参数动态补写 `props`（如当前详情 id）时，在此对注册项 `props` 做补充。
  - 需要记录「挂载开始」时间点，与 `afterMount` 配对计算子应用自身挂载耗时。
- 不用：
  - 不要在这里操作子应用 DOM，此时容器内还没有子应用节点。
  - 不要在这里做异步阻塞式鉴权，鉴权应放在 `beforeLoad`，否则资源已下载却仍拦在门外。
  - 不要用它替代子应用自己的 `bootstrap`，子应用内部初始化属于子应用职责。

## 签名与参数

```ts
beforeMount: Array<(app: RegistrableApp) => unknown>
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `lifeCycles.beforeMount` | `Array<(app) => unknown>` | 以数组传入，多个回调按顺序执行 |
| `app` | `RegistrableApp` | 当前应用的注册信息，可读取 `name`、`props`、`activeRule` |
| 返回值 | `unknown` | 一般同步返回；返回 Promise 时 qiankun 会等待其 resolve |
| 触发时机 | — | 每次挂载（含重复进入）都会触发，不是仅首次 |

无返回值语义；副作用仅限于基座侧，对子应用的影响只有「是否及时得到 `props`」。

## 使用规范

1. 只在基座侧注册，且注册必须发生在 `start` 之前，否则首批挂载不会执行该钩子。
2. 与 `afterMount` 必须成对使用：`beforeMount` 开 loading，`afterMount` 关 loading，避免异常路径下 loading 永久停留。
3. 补写 `props` 时只放可序列化的轻量字段或函数，禁止把组件实例、DOM 节点塞进去。
4. 关闭 loading 的逻辑要能容忍未开启的情况（子应用挂载失败时 `afterMount` 不会执行，需在全局错误处理里兜底关闭）。
5. 钩子对每次挂载都触发，loading 开关要做幂等，避免多次进入后计数错乱。
6. 同一应用不要重复注册同名钩子导致 loading 开关被调用多次，多个回调按需合并。
7. 需要区分应用用 `app.name` 判断，不要为每个子应用写一套 `beforeMount`。

## 反例

```ts
// 错误：在 beforeMount 里操作子应用 DOM，此时容器还是空的
beforeMount: [(app) => {
  document.querySelector('#subapp-container .app-header')!.innerHTML = '加载中';
}],
```

```ts
// 错误：只在 afterMount 关 loading，挂载失败时 loading 永久停留
beforeMount: [() => showGlobalLoading()],
afterMount: [() => hideGlobalLoading()],
```

## 示例

```ts
// 基座：loading 成对开关 + 按路由补写 props
import { registerMicroApps, start } from 'qiankun';

let loadingCount = 0;
const showLoading = () => { if (loadingCount++ === 0) document.body.classList.add('app-loading'); };
const hideLoading = () => { if (loadingCount > 0 && --loadingCount === 0) document.body.classList.remove('app-loading'); };

registerMicroApps(
  [{ name: 'order', entry: '//cdn.example.com/order/', container: '#subapp-container', activeRule: '/order' }],
  {
    beforeMount: [
      () => showLoading(),
      (app) => {
        // 挂载前补写当前路由参数，子应用 mount 即可读到
        app.props = { ...app.props, entryFrom: location.pathname };
      },
    ],
    afterMount: [() => hideLoading()],
    // 挂载失败时不会有 afterMount，需在全局错误里兜底关闭
  }
);

start();
```
