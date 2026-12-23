---
skill: antd-mobile
title: Modal
category: 反馈
names: [Modal]
summary: 带标题与图片区的强化确认弹窗，与 Dialog 二选一使用
---

# `Modal`

> 返回目录：[index.md](../index.md)

## 用途
比 `Dialog` 更「重」的确认弹窗：带标题区、可放图片 / 图标区与动作区，常用于需要强视觉提示的场景（风险提示、重要协议确认、带插图的版本更新）。它同样支持受控与命令式（`Modal.confirm` / `Modal.alert`）两种用法。与 `Dialog` 的职责重叠，同一业务流里只应选一种。

## 何时使用 / 何时不用
- 用：需要醒目插图的强确认（风险交易提示、账户安全提醒）。
- 用：标题 + 说明 + 两个动作的标准化确认框。
- 用：需要在弹窗里展示关键信息摘要（金额、订单号）。
- 不用：普通二次确认，改用更轻的 `Dialog.confirm`，避免全站出现两种确认框。
- 不用：轻提示，改用 `Toast`。
- 不用：自定义表单内容，改用 `Popup` 或 `CenterPopup`。
- 不用：底部动作列表，改用 `ActionSheet`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `visible` | 是否显示 | 受控，配 `onClose` |
| `title` / `content` | 标题与正文 | 标题不超过 12 字，正文写清后果 |
| `image` | 顶部图片 / 插图 | 需压缩，避免弹窗首帧空白 |
| `actions` | 动作数组，含 `key` / `text` / `danger` / `bold` / `onClick` | 按钮顺序：次要操作在前，主操作在后 |
| `closeOnAction` | 点击动作后关闭 | 异步确认时注意与 loading 的配合 |
| `onClose` | 关闭回调 | 必须处理 |
| `afterClose` | 关闭动画结束 | 用于重置状态 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则弹窗圆角、图片区与按钮分隔线样式缺失。
2. 与 `Dialog` 二选一并保持全站一致：用户在同一 App 里看到两种确认框会怀疑是不同来源。
3. 危险操作的按钮用 `danger`，且按钮文案用动词（「删除」「退出」），不要用「确定 / 取消」这种无法判断后果的写法。
4. 异步动作同样支持返回 Promise 展示 loading，不要在动作回调里手动加 `Spin`。
5. `image` 要提前压缩并预留尺寸，图片加载完成后弹窗高度跳动会让用户误点到按钮。
6. 受控用法必须在 `onClose` 里改 `visible`，否则关不掉。
7. 弹窗内容不要超过一屏，超出时改用页面或 `Popup`，强提示里加滚动条体验很差。
8. `Modal` 渲染在 `body` 下，主题取根节点 `ConfigProvider`。

## 反例
```tsx
// 错误：与 Dialog 混用同一业务流的确认；按钮写"确定/取消"不说明后果
Modal.confirm({ content: '确定吗？', onConfirm: () => api.pay() });
Dialog.confirm({ content: '确定吗？', onConfirm: () => api.refund() });
```

## 示例
```tsx
import { Modal, Toast } from 'antd-mobile';

export function RiskConfirm({ amount, onDone }: { amount: string; onDone: () => void }) {
  return (
    <Modal
      visible
      title="风险提示"
      image="https://cdn.example.com/risk-warning.png"
      content={`本次转账金额 ${amount} 元，收款方为首次交易对象，请确认无误后继续`}
      closeOnAction
      onClose={onDone}
      actions={[
        { key: 'cancel', text: '再想想', onClick: onDone },
        {
          key: 'confirm',
          text: '确认转账',
          bold: true,
          onClick: async () => {
            // 返回 Promise，按钮自动 loading；失败抛出保持弹窗打开
            await api.transfer(amount);
            Toast.show({ content: '转账已提交', duration: 2000 });
            onDone();
          },
        },
      ]}
    />
  );
}
```
