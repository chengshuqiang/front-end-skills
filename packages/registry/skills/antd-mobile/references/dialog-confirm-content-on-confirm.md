---
skill: antd-mobile
title: Dialog.confirm({ content, onConfirm })
category: 命令式 API
names: [Dialog.confirm({ content, onConfirm })]
summary: 命令式二次确认弹窗，onConfirm 返回 Promise 时自动展示 loading
---

# `Dialog.confirm({ content, onConfirm })`

> 返回目录：[index.md](../index.md)

## 用途
在任意业务代码里弹出「确定 / 取消」的二次确认框，是移动端防止误操作的标准手段。`onConfirm` 返回 Promise 时，确认按钮会自动进入 loading 并在 resolve 后关闭弹窗，因此非常适合「确认后立即发请求」的流程。比自研确认框更可靠：它统一了按钮顺序、遮罩行为与关闭时机。

## 何时使用 / 何时不用
- 用：删除、退出登录、放弃修改等破坏性操作的确认。
- 用：需要执行异步请求的确认（确认后调用接口，成功后关闭）。
- 用：金额、数量等需要用户复核后才提交的操作。
- 不用：只是告知信息，改用 `Dialog.alert`。
- 不用：多个并列动作供选择，改用 `ActionSheet`。
- 不用：操作可撤销且成本低（取消关注），直接执行 + `Toast` 更流畅。
- 不用：弹窗里需要输入内容，改用 `Popup` + `Form`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `content` | 确认正文 | 必须写清后果与不可逆性 |
| `onConfirm` | 确认回调 | 返回 Promise 时按钮自动 loading，resolve 后关闭 |
| `onCancel` | 取消回调 | 用于埋点或恢复被中断的流程 |
| `title` | 标题 | 不超过 12 字 |
| `confirmText` / `cancelText` | 按钮文案 | 用动词表达后果（「删除」「退出」），以安装版本支持为准 |
| `closeOnAction` | 点击按钮后关闭 | 异步确认保持默认行为即可 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则弹窗按钮的分隔线与遮罩动画缺失，确认态 loading 也不显示。
2. `onConfirm` 里必须处理异常：捕获后提示并 `throw`，让弹窗保持打开；捕获后静默吞掉会让用户误以为成功。
3. 不要把提交逻辑同时写在 `onConfirm` 和外面的按钮回调里，会执行两次。
4. 文案必须写清「后果 + 是否可恢复」，例如「删除后订单记录不可恢复」。
5. 避免在循环、轮询或渲染函数里调用，连续触发会叠加多层弹窗。
6. 弹窗渲染到 `body` 下，组件卸载后仍可能弹出；路由切换后的异步回调里要加保护（如 `AbortController` 或挂载标记）。
7. 危险动作的确认按钮应有区分度（`danger` 文案或 `actions` 自定义），不要与普通确认共用同一套文案。
8. 需要等待异步结果时不要手动加全局 loading，依赖 `onConfirm` 的 Promise 即可，避免双 loading。

## 反例
```tsx
// 错误：onConfirm 里静默吞异常，失败也关闭弹窗，用户以为成功
Dialog.confirm({
  content: '确认删除？',
  onConfirm: () => api.remove(id).catch(() => {}),
});
```

## 示例
```tsx
import { Dialog, Toast } from 'antd-mobile';

export async function confirmCancelOrder(orderId: string, refresh: () => void) {
  // onConfirm 返回 Promise：确认按钮自动 loading，成功后关闭
  await Dialog.confirm({
    title: '取消订单',
    content: '取消后订单占用的库存会释放，优惠券不返还，确认取消？',
    confirmText: '取消订单',
    cancelText: '再想想',
    onConfirm: async () => {
      try {
        await api.cancelOrder(orderId);
        Toast.show({ content: '订单已取消', duration: 2000 });
        refresh();
      } catch (err) {
        // 提示后重新抛出，弹窗保持打开，用户可重试
        Toast.show({ content: '取消失败，请稍后重试', duration: 2000 });
        throw err;
      }
    },
  });
}
```
