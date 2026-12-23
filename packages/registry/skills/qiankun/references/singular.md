---
skill: qiankun
title: singular
category: 沙箱与样式隔离
names: [singular]
summary: 约束同一时间只渲染一个子应用实例，新应用命中前先卸载旧应用
---

# `singular`

> 返回目录：[index.md](../index.md)

## 用途

`singular` 约束同一时间只渲染一个子应用实例：新的子应用命中时，旧的先 `unmount` 再挂载新的，避免两个应用在同一个容器里互相覆盖 DOM、重复注册监听。默认开启，是路由式整页切换最省心的形态；只有需要同屏并列多个应用或额外挂微件时才需要放开。

## 何时使用 / 何时不用

- 用：
  - 路由式整页切换的常规场景，保持默认 `true`。
  - 需要保证「先卸载旧的、再挂载新的」顺序，避免两个应用短暂并存。
  - 弹窗或侧栏要额外挂一个子应用时，只对那个实例传 `false`。
- 不用：
  - 同屏并列多个子应用（双栏对比、仪表盘多卡片各是一个应用）必须关闭。
  - 同名应用被 `loadMicroApp` 重复加载的场景，`singular` 管不到，要靠实例管理。
  - 需要缓存多个应用实例做快速切换时，用应用内状态保持方案，而不是关掉单实例约束。

## 签名与参数

```ts
start({ singular?: boolean })              // 默认 true
loadMicroApp(app, { singular?: boolean })  // 针对单个实例覆盖
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `singular` | `boolean` | 默认 `true`，同一时间只渲染一个子应用 |
| 作用范围 | — | `start` 里配是全局默认，`loadMicroApp` 的 configuration 里配只影响该实例 |
| 生效时机 | — | 挂载时判定，运行期修改需重新加载子应用 |
| 扩展形式 | — | 是否支持按应用传入函数判定以安装版本为准，不要依赖未文档化写法 |

无返回值；副作用是命中新应用时触发旧应用的 `beforeUnmount` 与 `unmount`，卸载不彻底会留下残留 DOM 与监听。

## 使用规范

1. 默认保持 `true`，只有确实需要同屏并存时才关；关闭后内存、事件与状态订阅的成本都会上升。
2. 关闭后每个实例必须使用独立容器，共用容器会互相覆盖 DOM。
3. 弹窗内再挂子应用不要在全局关 `singular`，只给该 `loadMicroApp` 传 `singular: false`。
4. 开启时切走会卸载旧应用，旧应用的 `unmount` 必须彻底（清定时器、取消订阅、销毁图表），否则切回来出现双份行为。
5. 关闭后多个 `activeRule` 同时命中会同时挂载，要确认布局、样式与容器都能承载。
6. `singular` 不解决同名重复加载：同名 `loadMicroApp` 多次调用仍产生多个实例，需自行持有并释放引用。
7. 微件关闭要显式 `unmount`，不要依赖下一个应用挂载时把它挤掉。

## 反例

```ts
// 错误：双栏对比需要两个子应用同时在线，却保持全局单实例，只有一侧渲染
start({ singular: true });
```

```ts
// 错误：放开单实例后仍把两个应用挂到同一容器，DOM 互相覆盖
loadMicroApp({ name: 'a', entry: '//cdn/a/', container: '#sub' }, { singular: false });
loadMicroApp({ name: 'b', entry: '//cdn/b/', container: '#sub' }, { singular: false });
```

## 示例

```ts
// 基座：路由式保持单实例，弹窗微件单独放开
import { loadMicroApp, registerMicroApps, start } from 'qiankun';

registerMicroApps([
  { name: 'order', entry: '//cdn.example.com/order/', container: '#subapp-container', activeRule: '/order' },
  { name: 'report', entry: '//cdn.example.com/report/', container: '#subapp-container', activeRule: '/report' },
]);

// 整页切换：同一时间只渲染一个子应用
start({ singular: true });

export async function openWidget(orderId: string) {
  const app = loadMicroApp(
    {
      name: `order-widget-${orderId}`, // 实例名区分业务
      entry: '//cdn.example.com/order-widget/',
      container: '#widget-container', // 容器必须独立
    },
    { singular: false, sandbox: true } // 只对该实例放开单实例约束
  );
  await app.mount();
  return app;
}
```
