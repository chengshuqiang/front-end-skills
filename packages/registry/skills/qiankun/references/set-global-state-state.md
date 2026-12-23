---
skill: qiankun
title: setGlobalState(state)
category: 全局状态
names: [setGlobalState(state)]
summary: 浅合并更新全局状态并广播给所有订阅应用，禁止高频与大对象
---

# `setGlobalState(state)`

> 返回目录：[index.md](../index.md)

## 用途

`setGlobalState` 更新全局状态并同步广播给所有已订阅的应用（含基座自身）。它由 `initGlobalState` 返回，基座与子应用都可调用，是跨应用传递「用户切换、主题切换、语言切换」等原子事件的通道。更新是浅合并：只覆盖传入的顶层字段。

## 何时使用 / 何时不用

- 用：
  - 登录态变化（登录、退出、切换租户）时通知所有子应用刷新。
  - 主题、语言、字体大小等全局偏好变化时。
  - 子应用需要回传少量基座级信息（如当前模块标题、未读数）。
- 不用：
  - 高频交互（滚动、输入、拖拽）不要用，每次调用都会同步回调所有订阅者。
  - 业务列表数据、表单数据不要用，走接口或子应用内部状态。
  - 需要「命令式触发动作」时不要塞状态字段，改用 `props` 传函数。

## 签名与参数

```ts
setGlobalState(state: Partial<GlobalState>): boolean
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `state` | `Partial<GlobalState>` | 浅合并进全局状态，只覆盖传入的顶层字段 |
| 合并深度 | — | 浅合并，嵌套对象会整体替换，不会递归合并 |
| 广播范围 | — | 所有订阅者（基座 + 子应用），含未挂载但已注册的订阅 |
| 返回值 | `boolean` | 表示本次更新是否被处理，具体语义以安装版本为准 |

副作用是同步触发所有 `onGlobalStateChange` 回调，回调内抛错会影响后续订阅者的执行。

## 使用规范

1. 只在基座 `initGlobalState` 之后使用同一组动作调用，不要在子应用里另建状态池。
2. 更新要「最小字段」：只传变化的键，禁止把整个 state 重新拼一遍，否则会触发无意义的全量回调。
3. 嵌套对象整体替换，需改深层字段时手动展开构造新对象，不要指望递归合并。
4. 禁止高频调用；确有高频需求时在调用侧加节流或改为子应用内部状态。
5. 值必须可序列化且体积可控，DOM、实例、超大数组不要放进来。
6. 子应用在 `unmount` 前不要再调用 `setGlobalState`，否则会给已卸载应用的回调队列追加任务。
7. 需要区分「谁的更新」时，在状态里带 `from` 字段或约定字段前缀，避免互相覆盖形成回环。

## 反例

```ts
// 错误：滚动事件里直接广播，几十个订阅者被高频回调拖垮
window.addEventListener('scroll', () => {
  actions.setGlobalState({ scrollY: window.scrollY });
});
```

```ts
// 错误：期望浅合并能改深层字段，实际把 user 整体替换掉了
actions.setGlobalState({ user: { name: 'b' } }); // id 丢失
```

## 示例

```ts
// 基座：登录态与主题变更时最小化广播
import { globalState } from './state/global';

export async function login(username: string, password: string) {
  const user = await api.login(username, password);
  localStorage.setItem('token', user.token);
  // 只传变化的字段
  globalState.setGlobalState({ user: { id: user.id, name: user.name } });
}

export function logout() {
  localStorage.removeItem('token');
  globalState.setGlobalState({ user: null });
}

export function toggleTheme(theme: 'light' | 'dark') {
  document.documentElement.dataset.theme = theme;
  globalState.setGlobalState({ theme });
}

// 需要改深层字段时显式构造新对象（浅合并不会递归）
export function renameUser(name: string) {
  const current = getSnapshot(); // 自行维护的最近一次状态快照
  if (!current.user) return;
  globalState.setGlobalState({ user: { ...current.user, name } });
}
```
