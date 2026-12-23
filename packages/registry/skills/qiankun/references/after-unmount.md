---
skill: qiankun
title: afterUnmount
category: 生命周期钩子
names: [afterUnmount]
summary: 子应用卸载完成后触发，用于清理容器残留节点与恢复基座布局
---

# `afterUnmount`

> 返回目录：[index.md](../index.md)

## 用途

`afterUnmount` 在子应用 `unmount` 生命周期执行完成后触发，此时子应用已释放自身实例，但容器里通常会残留子应用留下的 DOM 结构。它是基座做收尾的时机：清空容器残留、恢复基座布局与滚动、重置该应用的缓存标记，为下次进入准备干净环境。

## 何时使用 / 何时不用

- 用：
  - 清空容器内的残留节点，避免下次挂载时新旧结构叠加导致错位。
  - 恢复被 `mounted` 类样式改过的基座布局（如全屏遮罩、`body` 上的类名）。
  - 重置「本次已加载」的一次性标记与容器滚动位置。
- 不用：
  - 不要在这里复用旧子应用实例，实例已销毁，任何引用都应丢弃。
  - 不要在这里重新 `start` 或重新注册应用，会引入重复沙箱与重复挂载。
  - 不要依赖它做资源释放，子应用内部的定时器、订阅必须在其自己的 `unmount` 里清理。

## 签名与参数

```ts
afterUnmount: Array<(app: RegistrableApp) => unknown>
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `lifeCycles.afterUnmount` | `Array<(app) => unknown>` | 以数组传入，按顺序执行 |
| `app` | `RegistrableApp` | 当前应用的注册信息，可据 `name` 精确清理 |
| 返回值 | `unknown` | 同步返回即可；返回 Promise 时会被等待 |
| 触发时机 | — | 每次卸载完成后触发，包括手动 `loadMicroApp` 的 `unmount` |

无返回值语义；副作用在基座侧，典型是 DOM 清理与布局恢复。

## 使用规范

1. 只在基座侧注册；`loadMicroApp` 场景通过第三个参数 `lifeCycles` 传入。
2. 清空容器用 `container.innerHTML = ''` 之外的方式更安全：先移除子应用根节点，避免连带清掉基座自己插入的 loading 占位。
3. 恢复布局必须与挂载时成对：`beforeMount` 或 `mount` 阶段加的类名、`overflow` 改动要在此撤销。
4. 不要在钩子里再次挂载子应用，重复挂载的典型现象是「切回来出现两份 DOM、事件触发两次」。
5. 需要下次进入时重新初始化时，把缓存标记在此重置，而不是在 `beforeLoad` 里靠猜测清理。
6. 子应用未正常卸载（抛错）时该钩子可能不执行，兜底清理要放在全局错误处理里。
7. 清空容器后不要把容器节点本身移除，容器是基座布局的一部分，下次挂载仍要用它。

## 反例

```ts
// 错误：在 afterUnmount 里重新挂载子应用，出现双实例与重复事件
afterUnmount: [async (app) => { await loadMicroApp({ ...app }); }],
```

```ts
// 错误：只清 DOM 不恢复 body 样式，退出后基座滚动被锁
afterUnmount: [() => { container.innerHTML = ''; }], // beforeMount 里加的 body 类未撤销
```

## 示例

```ts
// 基座：清残留节点 + 恢复布局 + 重置缓存标记
import { registerMicroApps, start } from 'qiankun';

const enteredOnce = new Set<string>();

registerMicroApps(
  [{ name: 'order', entry: '//cdn.example.com/order/', container: '#subapp-container', activeRule: '/order' }],
  {
    beforeMount: [(app) => {
      document.body.classList.add('micro-app-active');
      if (!enteredOnce.has(app.name)) enteredOnce.add(app.name);
    }],
    afterUnmount: [
      (app) => {
        const container = document.querySelector<HTMLDivElement>('#subapp-container');
        if (!container) return;
        // 只移除子应用根节点，保留基座自己的占位元素
        container.querySelectorAll(':scope > [data-name="qiankun-subapp"]').forEach((el) => el.remove());
        window.scrollTo(0, 0);
        track('micro_app_unmounted', { name: app.name });
      },
      () => {
        document.body.classList.remove('micro-app-active');
      },
    ],
  }
);

start();
```
