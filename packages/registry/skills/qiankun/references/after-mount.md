---
skill: qiankun
title: afterMount
category: 生命周期钩子
names: [afterMount]
summary: 子应用挂载完成后触发，用于关 loading、上报考耗与通知基座初始化完成
---

# `afterMount`

> 返回目录：[index.md](../index.md)

## 用途

`afterMount` 在子应用 `mount` 生命周期执行完成后触发，此时子应用 DOM 已渲染进容器。它是基座侧「子应用可用」的唯一可靠信号，因此适合关闭 loading、上报端到端耗时、触发依赖子应用存在的后续动作（如首屏埋点、聚焦、尺寸重算）。

## 何时使用 / 何时不用

- 用：
  - 关闭 `beforeMount` 打开的 loading，恢复页面可交互状态。
  - 上报子应用加载与挂载耗时，定位首屏慢的模块。
  - 子应用渲染后需要基座做联动时（如隐藏骨架、刷新容器滚动位置、通知图表重算尺寸）。
- 不用：
  - 不要在这里调用 `start` 或 `registerMicroApps`，会造成沙箱实例重复与不可预期的重挂载。
  - 不要在这里做重计算或同步大循环，它在主线程紧贴挂载之后执行，会直接拉长可交互时间。
  - 不要依靠它做子应用内部初始化，那属于子应用 `mount` 的职责。

## 签名与参数

```ts
afterMount: Array<(app: RegistrableApp) => unknown>
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `lifeCycles.afterMount` | `Array<(app) => unknown>` | 以数组传入，按注册顺序执行 |
| `app` | `RegistrableApp` | 当前应用的注册信息，含 `name`、`entry`、`props` |
| 返回值 | `unknown` | 同步返回即可；返回 Promise 时 qiankun 会等待 |
| 触发次数 | — | 每次挂载成功都会触发，重复进入会多次执行 |

无返回值语义；副作用在基座侧，典型是 UI 状态切换与埋点上报。

## 使用规范

1. 只在基座注册，且注册发生在 `start` 之前；`start` 之后再传的钩子不会作用于已加载应用。
2. 与 `beforeMount` 成对：开关 loading 必须配对，异常路径由全局错误处理兜底关闭。
3. 子应用挂载失败时 `afterMount` 不会执行，不要让关键 UI 恢复完全依赖它。
4. 钩子会多次触发，内部逻辑要幂等：埋点用固定事件名加 `app.name` 维度，不要累加计数器。
5. 不要在回调里重新注册应用或再次 `start`，这是重复挂载、事件重复触发的高发原因。
6. 需要容器尺寸稳定后再执行的动作（图表、地图、虚拟列表）在此触发一次 `resize`，不要再走定时器轮询。
7. 耗时统计要在 `beforeLoad` 记录起点、此处记录终点，用 `app.name` 覆盖写，避免并发时串数据。

## 反例

```ts
// 错误：在 afterMount 里再次 start，沙箱实例翻倍，子应用被挂载两次
afterMount: [() => { start({ sandbox: true }); }],
```

```ts
// 错误：每次挂载都累加计数器，重复进入后数值失真
afterMount: [() => { mountedTimes++; track('mount', mountedTimes); }],
```

## 示例

```ts
// 基座：关闭 loading、上报耗时、通知容器重算尺寸
import { registerMicroApps, start } from 'qiankun';

const loadStartAt = new Map<string, number>();

registerMicroApps(
  [{ name: 'order', entry: '//cdn.example.com/order/', container: '#subapp-container', activeRule: '/order' }],
  {
    beforeLoad: [(app) => { loadStartAt.set(app.name, performance.now()); }],
    beforeMount: [() => showGlobalLoading()],
    afterMount: [
      () => hideGlobalLoading(),
      (app) => {
        const startAt = loadStartAt.get(app.name) ?? performance.now();
        // 覆盖写，避免重复进入时累加
        track('micro_app_ready', { name: app.name, cost: Math.round(performance.now() - startAt) });
      },
      () => {
        // 子应用 DOM 已就绪，通知内部图表容器重算尺寸
        window.dispatchEvent(new Event('resize'));
      },
    ],
  }
);

start();
```
