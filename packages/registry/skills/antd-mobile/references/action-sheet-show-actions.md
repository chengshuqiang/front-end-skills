---
skill: antd-mobile
title: ActionSheet.show({ actions })
category: 命令式 API
names: [ActionSheet.show({ actions })]
summary: 命令式底部动作面板，actions 项需含 key、text 并自行关闭面板
---

# `ActionSheet.show({ actions })`

> 返回目录：[index.md](../index.md)

## 用途
在业务回调里直接弹出底部动作面板，不需要提前在 JSX 里挂载 `<ActionSheet>` 并维护 `visible`。适合散落在多处的「更多操作」场景：分享、切换账号、列表行操作。参数与组件式 `ActionSheet` 一致，`actions` 描述每个可选动作。

## 何时使用 / 何时不用
- 用：点击按钮后立刻弹出动作列表，不希望在页面里维护额外状态。
- 用：多个页面共用同一个「更多操作」面板的处理函数。
- 用：动作项是动态生成的（权限不同展示不同动作）。
- 不用：需要受控地修改面板内容（如面板内表单），改用组件式 `<ActionSheet visible>`。
- 不用：只需确认一件事，改用 `Dialog.confirm`。
- 不用：动作项超过 8 个，改为独立页面，命令式面板无法承载滚动与搜索。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `actions` | 动作数组，含 `key` / `text` / `danger` / `onClick` | 必填，`key` 唯一，`text` 独立表达动作 |
| `extra` | 顶部说明 | 回显操作对象（订单号、联系人） |
| `cancelText` | 取消按钮文案 | 不传时也需要 `closeOnAction` 或手动关闭 |
| `closeOnAction` | 点击动作后自动关闭 | 需要二次确认或异步操作时关闭此项，改为手动关闭 |
| `onAction` | 统一动作回调 | 与单项 `onClick` 二选一 |
| 返回句柄 | `ActionSheet.show()` 的返回值 | 具体关闭方法以安装版本为准，可调用其 `close()` |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则面板的圆角、动画与遮罩样式全部缺失，可能出现裸列表。
2. 每个 action 的 `onClick` 必须关闭面板（或依赖 `closeOnAction`），否则动作执行后面板仍停在页面上。
3. 需要「先确认再执行」的动作（删除）应关闭 `closeOnAction`，先弹 `Dialog.confirm`，确认后再关闭面板。
4. 命令式面板渲染到 `body`，与组件生命周期无关；组件已卸载后仍可弹出，路由跳转后的异步回调里要避免调用。
5. 动态生成 `actions` 时要过滤掉无权限项，不要展示后禁用，用户会反复点击。
6. 破坏性动作必须 `danger: true`，并且点击后二次确认。
7. 同屏只允许一个命令式面板，连续调用会叠加多层遮罩，需要先关闭再打开。
8. 面板底部要考虑安全区，命令式面板通常自带，但自定义 `extra` 内容时要注意高度。

## 反例
```tsx
// 错误：action 的 onClick 里不关闭面板；删除动作无 danger 也无二次确认
ActionSheet.show({
  actions: [
    { key: 'del', text: '删除', onClick: () => api.remove(id) },
  ],
});
```

## 示例
```tsx
import { ActionSheet, Dialog, Toast } from 'antd-mobile';

export function openRowActions(orderId: string) {
  const handler = ActionSheet.show({
    extra: `订单 ${orderId}`,
    cancelText: '取消',
    actions: [
      {
        key: 'copy',
        text: '复制订单号',
        onClick: () => {
          void navigator.clipboard.writeText(orderId);
          handler.close();                      // 动作后主动关闭
          Toast.show({ content: '已复制', duration: 1500 });
        },
      },
      {
        key: 'delete',
        text: '删除订单',
        danger: true,                           // 破坏性动作标红
        onClick: () => {
          handler.close();                      // 先关面板，再弹确认
          Dialog.confirm({
            content: '删除后订单记录不可恢复，确认删除？',
            onConfirm: async () => {
              await api.removeOrder(orderId);
              Toast.show({ content: '已删除', duration: 2000 });
            },
          });
        },
      },
    ],
  });
}
```
