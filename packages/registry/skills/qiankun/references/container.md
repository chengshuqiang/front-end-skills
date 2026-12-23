---
skill: qiankun
title: container
category: 路由与资源路径
names: [container]
summary: 基座中承载子应用的 DOM 容器，须在挂载前已存在且选择器唯一
---

# `container`

> 返回目录：[index.md](../index.md)

## 用途

`container` 指定基座里哪块 DOM 用来承载子应用。qiankun 把子应用 HTML 模板插入该节点，并把子应用实例的挂载点定位到该节点内部。它决定了子应用的可见区域、定位参照与尺寸计算，也是「子应用不显示」类问题最常见的排查点。

## 何时使用 / 何时不用

- 用：
  - 路由式接入时，在基座布局里预留一个固定容器节点，注册项统一指向它。
  - `loadMicroApp` 多实例场景，为每个微件各自创建独立容器。
  - 弹窗内挂载子应用时，把容器指向弹窗内容区域而不是 `body`。
- 不用：
  - 不要用 `body` 或基座根节点作为容器，子应用会与基座布局、样式直接争抢。
  - 不要指向子应用内部的节点，`container` 必须属于基座文档。

## 签名与参数

```ts
container: string | HTMLElement
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `container` | `string` | CSS 选择器，必须能匹配到基座当前已存在的节点 |
| `container` | `HTMLElement` | 直接传元素，适合动态创建容器与多实例场景 |
| 节点归属 | — | 必须是基座文档中的节点，不能是子应用内部渲染出来的节点 |
| 唯一性 | — | 同一容器同一时刻只应承载一个子应用实例 |

无返回值；副作用是子应用的 DOM 会被插入该节点，卸载后节点内会留下子应用残留结构。

## 使用规范

1. 容器必须在注册与挂载时已存在于文档中：等基座布局渲染完成（`nextTick` / `useEffect` 之后）再调用 `start`。
2. 选择器要唯一，`document.querySelector` 只取第一个匹配项，多个同名容器会导致挂载到错误位置。
3. 容器处于 `display: none` 时尺寸为 0，图表、虚拟列表、地图会按 0 宽高初始化，改用 `visibility` 或延迟到可见后再挂载。
4. 路由切换会重建基座视图时，容器不要放在会被销毁的节点里，否则子应用 DOM 丢失而实例仍在。
5. 关闭弹窗或微件后，`loadMicroApp` 的实例要手动 `unmount` 并清空容器残留节点。
6. 不要在 `beforeMount` 里操作子应用 DOM，此时容器内还是空的。
7. 容器的定位与 `overflow` 由基座控制，子应用内部的绝对定位以容器为参照，不要给容器加奇怪的 transform。

## 反例

```ts
// 错误：注册时容器还不存在（基座布局尚未渲染），子应用挂不上
registerMicroApps([{ name: 'order', entry: '//cdn/order/', container: '#subapp-container', activeRule: '/order' }]);
start();
```

```ts
// 错误：容器默认隐藏，图表按 0 宽高初始化
<template><div id="subapp-container" style="display: none"></div></template>
```

## 示例

```ts
// 基座：等布局渲染完成后再注册启动
import { registerMicroApps, start } from 'qiankun';

export async function bootstrapMicroFrontend() {
  // 确保容器节点已经插入文档
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

  const container = document.querySelector<HTMLDivElement>('#subapp-container');
  if (!container) {
    throw new Error('子应用容器 #subapp-container 未渲染');
  }

  registerMicroApps([
    {
      name: 'order',
      entry: import.meta.env.PROD ? '//cdn.example.com/order/' : '//localhost:8081',
      container: '#subapp-container',
      activeRule: '/order',
    },
  ]);

  start({ sandbox: true });
}
```
