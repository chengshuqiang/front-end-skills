---
skill: qiankun
title: beforeLoad
category: 生命周期钩子
names: [beforeLoad]
summary: 子应用加载资源前的钩子，可做埋点、权限拦截，返回 rejected 会中断加载
---

# `beforeLoad`

> 返回目录：[index.md](../index.md)

## 用途

`beforeLoad` 在 qiankun 开始拉取子应用 HTML 与脚本之前触发，是整条加载链路里最早能介入的时机。它适合记录加载开始时间、上报埋点、按权限决定是否允许加载。因为它返回的 Promise 会被等待，reject 会直接中断加载，所以也是「无权限时不加载子应用」的唯一官方入口。

## 何时使用 / 何时不用

- 用：
  - 需要统计子应用加载耗时（配合 `afterMount` 计算端到端时长）。
  - 需要按登录态或权限在加载前拦截，避免加载后再跳转造成的资源浪费。
  - 需要在加载前做一次全局提示（如「正在进入 XX 模块」）。
- 不用：
  - 不要在这里等待业务接口（用户信息、菜单权限条数等），会把子应用白屏时间拉长成接口耗时。
  - 不要在这里做 DOM 操作或子应用内部初始化，此时子应用代码尚未下载。
  - 权限校验同步可得时，不必用 `beforeLoad` 异步拦截，直接在基座路由守卫里处理更快。

## 签名与参数

```ts
beforeLoad: Array<(app: RegistrableApp) => Promise<unknown>>
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `lifeCycles.beforeLoad` | `Array<(app) => Promise<unknown>>` | 注册项里以数组传入，支持多个回调 |
| `app` | `RegistrableApp` | 当前待加载应用的注册信息，含 `name`、`entry`、`activeRule`、`props` |
| 返回值 | `Promise<unknown>` | resolve 继续加载；reject 中断加载并进入全局错误处理 |
| 执行次数 | — | 每次触发加载都会执行，包括被缓存后再激活时的加载判定 |

无返回值语义；副作用是改变加载流程：resolve 放行、reject 中止，且同一应用可注册多个 `beforeLoad` 依次执行。

## 使用规范

1. 只在基座的 `registerMicroApps(apps, lifeCycles)` 或 `loadMicroApp(app, conf, lifeCycles)` 中注册，子应用侧无法控制。
2. 所有回调按数组顺序串行执行，任一 reject 即中断，因此拦截逻辑要放在最前面且明确抛错原因。
3. reject 必须配套 `addGlobalUncaughtErrorHandler` 的用户可见提示，否则用户只看到页面不出现。
4. 不要在 `beforeLoad` 里等待接口或 `await` 长时间任务，它直接串在首屏关键路径上。
5. 钩子会被多次触发（重复进入、缓存命中），副作用要做幂等，计时用 `app.name` 作为 key 覆盖写。
6. 需要按应用差异化处理时用 `app.name` 分支，不要写多份 `beforeLoad` 注册不同应用。
7. 抛错信息里带上 `app.name` 与 `entry`，否则线上只能看到一条无上下文的异常。

## 反例

```ts
// 错误：在加载前 await 业务接口，子应用白屏时间被接口耗时拖长
beforeLoad: [async (app) => {
  const menus = await fetchMenus(); // 300ms 起步
  if (!menus.length) throw new Error('no menu');
}],
```

```ts
// 错误：reject 后没有任何用户提示，页面停在空白且无反馈
beforeLoad: [async () => {
  if (!hasPermission()) throw new Error('forbidden');
}],
```

## 示例

```ts
// 基座：埋点 + 权限拦截 + 全局提示
import { addGlobalUncaughtErrorHandler, registerMicroApps, start } from 'qiankun';

const loadStartAt = new Map<string, number>();

registerMicroApps(
  [{ name: 'order', entry: '//cdn.example.com/order/', container: '#subapp-container', activeRule: '/order' }],
  {
    beforeLoad: [
      async (app) => {
        loadStartAt.set(app.name, performance.now());
        track('micro_app_load_start', { name: app.name, entry: app.entry });
      },
      async (app) => {
        // 同步读本地缓存的权限快照，不发起请求
        if (!getCachedPermissions().includes(app.name)) {
          showToast(`暂无 ${app.name} 模块权限`);
          throw new Error(`[qiankun] ${app.name} 无访问权限`);
        }
      },
    ],
    afterMount: [(app) => {
      const start = loadStartAt.get(app.name);
      if (start) track('micro_app_load_end', { name: app.name, cost: performance.now() - start });
    }],
  }
);

addGlobalUncaughtErrorHandler((event) => showReloadTip(String(event)));
start();
```
