---
skill: antd-mobile
title: Modal.confirm({ content })
category: 命令式 API
names: [Modal.confirm({ content })]
summary: 命令式强确认弹窗，带标题与图片区，与 Dialog 二选一
---

# `Modal.confirm({ content })`

> 返回目录：[index.md](../index.md)

## 用途
在业务回调里弹出一个带标题区、可带插图的强化确认框，用于需要「比 Dialog 更醒目」的场景：风险交易确认、重要协议签署、带插图的版本提示。它支持异步确认与自定义动作数组。与 `Dialog.confirm` 的区别主要是视觉重量与内容结构（有图片区）。

## 何时使用 / 何时不用
- 用：风险操作确认（异常登录、异地转账）。
- 用：需要一张插图强调的提示（安全提醒、活动预告）。
- 用：需要在弹窗里展示关键信息摘要（金额、收款方）。
- 不用：普通二次确认，改用更轻的 `Dialog.confirm`，避免全站两套确认框。
- 不用：需要输入内容，改用 `Popup` + `Form`。
- 不用：只是告知，改用 `Dialog.alert` 或 `NoticeBar`。
- 不用：底部动作列表，改用 `ActionSheet.show`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `content` | 正文 | 说明风险点与操作后果 |
| `title` | 标题 | 不超过 12 字 |
| `image` | 顶部插图 | 需压缩并预留尺寸，避免弹窗高度跳动 |
| `actions` | 自定义按钮数组（`key` / `text` / `danger` / `bold` / `onClick`） | 异步动作返回 Promise 可自动 loading |
| `onConfirm` / `onCancel` | 确认与取消回调 | 与 `actions` 二选一，不要混用 |
| `closeOnAction` | 点击动作后关闭 | 异步确认时保持默认 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则弹窗的图片区、按钮排版与遮罩动画全部缺失。
2. 与 `Dialog` 二选一并全站统一：同一 App 出现两种确认框会让用户怀疑是外挂页面。
3. `image` 必须压缩并预留宽高，图片加载完成引起的高度变化会让用户误点按钮。
4. 风险确认的按钮文案要能表达后果（「确认转账」「暂不转账」），不要用「确定 / 取消」。
5. 异步动作返回 Promise 时按钮自动 loading；不要在回调里再加全局 loading 或手动关闭弹窗。
6. 异常要提示并重新抛出，保持弹窗打开；静默吞异常会让用户以为已完成高危操作。
7. 不要在渲染函数或轮询里调用，会叠加多层弹窗。
8. 弹窗渲染到 `body` 下，主题来自根节点 `ConfigProvider`。

## 反例
```tsx
// 错误：与 Dialog 混用同一业务；按钮写"确定/取消"，用户无法判断后果
Modal.confirm({ content: '确定吗？', onConfirm: () => api.transfer(amount) });
Dialog.confirm({ content: '确定吗？', onConfirm: () => api.refund(amount) });
```

## 示例
```tsx
import { Modal, Toast } from 'antd-mobile';

export function confirmRiskTransfer(params: { amount: string; payee: string }) {
  Modal.confirm({
    title: '风险提示',
    image: 'https://cdn.example.com/warning.webp',
    content: `${params.payee} 为首次交易对象，本次转账 ${params.amount} 元，请再次核对收款信息`,
    actions={[
      { key: 'cancel', text: '暂不转账' },
      {
        key: 'ok',
        text: '确认转账',
        bold: true,
        onClick: async () => {
          // 返回 Promise：按钮自动 loading，失败抛出保持弹窗
          try {
            await api.transfer(params);
            Toast.show({ content: '转账已提交', duration: 2000 });
          } catch (err) {
            Toast.show({ content: '转账失败，请重试', duration: 2000 });
            throw err;
          }
        },
      },
    ]}
  });
}
```
