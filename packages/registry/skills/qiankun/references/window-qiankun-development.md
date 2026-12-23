---
skill: qiankun
title: window.__QIANKUN_DEVELOPMENT__
category: 子应用契约与注入变量
names: [window.__QIANKUN_DEVELOPMENT__]
summary: qiankun 注入的开发模式布尔标记，仅用于输出调试信息，不可用于业务分支
---

# `window.__QIANKUN_DEVELOPMENT__`

> 返回目录：[index.md](../index.md)

## 用途

`window.__QIANKUN_DEVELOPMENT__` 是 qiankun 注入到子应用运行环境的布尔标记，用来判断当前是否处于 qiankun 的开发模式。它只服务于调试：开发模式下打印子应用加载、容器、props 等信息；生产构建不应据此改变任何业务行为。

## 何时使用 / 何时不用

- 用：
  - 在子应用里只于开发期输出 qiankun 相关调试信息（入口、容器、传入的 props）。
  - 排障时确认当前运行是否走了开发模式。
  - 封装统一调试开关时作为其中一个判断条件。
- 不用：
  - 不要用它做业务分支（走 A 逻辑还是 B 逻辑），生产行为会与开发不一致。
  - 不要用它替代构建期环境变量（`import.meta.env.PROD`、`process.env.NODE_ENV`）。
  - 不要假定它在生产一定存在或一定为 `false`，取值以安装版本为准。

## 签名与参数

```ts
window.__QIANKUN_DEVELOPMENT__?: boolean
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| 值 | `boolean \| undefined` | 开发模式为真；独立运行或未注入时为 `undefined` |
| 注入者 | — | 由 qiankun 运行时注入，子应用不需要也不应该写入 |
| 与 `__POWERED_BY_QIANKUN__` 区别 | — | 前者表示是否开发模式，后者表示是否被基座加载，二者不可互替 |
| 稳定性 | — | 属于实现细节，不同版本的存在性与取值可能不同，以安装版本为准 |

无返回值；读取无副作用，但用它包裹的调试代码若在生产构建中未剔除，会增加体积与日志噪音。

## 使用规范

1. 只在调试日志、性能打点等非业务分支中使用，并与 `__POWERED_BY_QIANKUN__` 组合判断。
2. 业务环境判断用构建期环境变量，或由基座通过 `props` 下发标记，不要读这个变量。
3. 读取前判空（真值判断或可选链），独立运行时该变量不存在。
4. 日志要能一键关闭（统一 `debug` 开关），不要到处散落裸 `console.log`。
5. 不要写入或改写该变量，会误导其它子应用与 qiankun 自身逻辑。
6. 升级 qiankun 后回归一次，确认调试输出仍按预期生效。
7. 不要与 `process.env.NODE_ENV` 重复判断，两者混用容易出现「开发环境也不打日志」的困惑。

## 反例

```ts
// 错误：拿它做业务分支，生产环境行为与开发不一致
if (window.__QIANKUN_DEVELOPMENT__) {
  useMockData();
}
```

```ts
// 错误：不判空直接取属性，独立运行时抛错
const isDev = window.__QIANKUN_DEVELOPMENT__.toString();
```

## 示例

```ts
// 子应用 src/debug.ts：只在 qiankun 开发模式下输出调试信息
const enabled =
  Boolean(window.__POWERED_BY_QIANKUN__) && Boolean(window.__QIANKUN_DEVELOPMENT__);

export function debug(...args: unknown[]) {
  if (!enabled) return; // 非开发模式静默
  console.info('[qiankun:dev]', ...args);
}

// 子应用 entry：挂载时打印关键信息，便于排障
export async function mount(props: QiankunProps) {
  debug('mounted', {
    name: props.name,
    hasContainer: Boolean(props.container),
  });
  // 渲染逻辑与调试开关无关，不受该变量影响
  render(props);
}
```
