---
skill: qiankun
title: sandbox.experimentalStyleIsolation
category: 沙箱与样式隔离
names: [sandbox.experimentalStyleIsolation]
summary: 给子应用样式自动加容器前缀，降低全局 CSS 污染基座与其它子应用的概率
---

# `sandbox.experimentalStyleIsolation`

> 返回目录：[index.md](../index.md)

## 用途

`sandbox.experimentalStyleIsolation` 开启后，qiankun 会给子应用加载的样式规则自动加上容器前缀，使子应用里裸写的 `.btn`、`.title` 只作用于自己所在的容器，不会污染基座和其它子应用。它是样式隔离的轻量方案：改动小、兼容性好，但属于实验特性，不能替代命名规范。

## 何时使用 / 何时不用

- 用：
  - 老旧子应用大量裸写全局类名，短期无法改造成带命名空间的样式。
  - 多个子应用共用同一套组件库版本，类名必然冲突。
  - 需要在不大改子应用构建的前提下快速上线。
- 不用：
  - 团队能规范使用 BEM 或 CSS Modules 时，按命名空间隔离更可控，不必依赖实验特性。
  - 子应用大量使用 CSS-in-JS 运行时注入、或把弹层 teleport 到 `body` 时，前缀覆盖不到，应改用 Shadow DOM 方案或手动加类名前缀。
  - 需要物理级隔离（样式完全不可能互相影响）时用 `strictStyleIsolation`，不要指望前缀方案。

## 签名与参数

```ts
start({ sandbox: { experimentalStyleIsolation: true } })
loadMicroApp(app, { sandbox: { experimentalStyleIsolation: true } })
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `experimentalStyleIsolation` | `boolean` | 默认 `false`；为 `true` 时给子应用样式规则加容器前缀 |
| 所属配置 | — | 位于 `sandbox` 对象内，`sandbox` 为 `false` 时该项不生效 |
| 作用对象 | — | 子应用加载的样式规则；挂到 `body` / `html` 的规则会被改写为容器内规则 |
| 隔离强度 | — | 只改选择器前缀，不改变层叠与优先级顺序，`!important` 与行内样式仍会穿透 |

无返回值；副作用是改写子应用样式选择器，子应用内针对 `body`、`:root` 的全局重置会失效。

## 使用规范

1. 仍要给子应用样式加命名前缀，前缀隔离只是兜底，不能替代规范。
2. 子应用不要把全局重置写在 `body`、`html`、`:root` 上，前缀化后这些规则不会命中，重置逻辑应放到子应用根容器内。
3. 弹窗、下拉、Tooltip 等挂到 `body` 的浮层样式不在容器内，需给浮层加固定类名前缀（组件库的 `getPopupContainer` 指到容器内更稳）。
4. 运行时动态注入样式（CSS-in-JS）在前缀改写上可能被漏掉，升级 qiankun 或组件库后要回归浮层样式。
5. 与 `strictStyleIsolation` 二选一，同时开启时的优先级以安装版本为准，不要依赖叠加效果。
6. 该配置在启动或加载时读取，改配置需要重新加载子应用，不要指望热更新生效。
7. 出现样式错乱先关掉此项做对比，能快速判断是前缀改写导致还是子应用自身选择器问题。

## 反例

```ts
// 错误：子应用在入口样式里写全局重置，前缀化后完全不生效
body { margin: 0; font-size: 14px; }
```

```ts
// 错误：以为开了前缀就万事大吉，浮层挂到 body 后样式仍然污染基座
start({ sandbox: { experimentalStyleIsolation: true } });
```

## 示例

```ts
// 基座：开启前缀隔离，同时保留 JS 沙箱
import { registerMicroApps, start } from 'qiankun';

registerMicroApps([
  {
    name: 'legacy-report',
    entry: import.meta.env.PROD ? '//cdn.example.com/report/' : '//localhost:8082',
    container: '#subapp-container',
    activeRule: '/report',
  },
]);

start({
  sandbox: {
    // 实验特性：给子应用样式规则加容器前缀，兜住裸写的全局类名
    experimentalStyleIsolation: true,
  },
});
```
