---
skill: antd-mobile
title: ActionSheet
category: 反馈
names: [ActionSheet]
summary: 底部动作列表面板，actions 用 key、text、danger 描述可选操作
---

# `ActionSheet`

> 返回目录：[index.md](../index.md)

## 用途
从底部弹出的动作列表，把「还有哪些事可做」平铺成一个纵向列表：分享渠道、更多操作、切换账号。相比 `Dialog` 的确认语义，它强调「选择一个动作」，选中后面板收起并执行。危险动作通过 `danger` 标红，让用户在同类操作里快速识别风险项。

## 何时使用 / 何时不用
- 用：分享面板（微信 / 朋友圈 / 复制链接）。
- 用：列表行的「更多」操作（编辑、置顶、删除）。
- 用：需要 3~6 个并列操作且不需要表单输入的场景。
- 不用：只需确认一件是否要做，改用 `Dialog.confirm`。
- 不用：操作项超过 8 个，改为独立「设置 / 更多」页面。
- 不用：需要在面板里输入内容（备注、金额），改用 `Popup` + `Form`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `visible` | 是否显示 | 受控，配 `onClose` |
| `actions` | 动作数组，元素含 `key` / `text` / `danger` / `disabled` / `description` / `onClick` | 必填，`text` 要能独立表达动作 |
| `extra` | 顶部说明区 | 放标题或当前对象信息（如「订单 123」） |
| `cancelText` | 取消按钮文案 | 不传时可能需要 `closeOnAction` 才能收起 |
| `onClose` | 关闭回调 | 必须绑定，否则遮罩点不掉 |
| `closeOnAction` | 点击动作后自动关闭 | 动作里要跳转时可关闭此项手动控制 |
| `onMaskClick` | 点击遮罩 | 建议保持开启，避免用户被卡住 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则面板圆角、动作分隔线与按钮按压态样式全部缺失。
2. 破坏性动作（删除、退出、注销）必须标 `danger`，并且点击后还要走一次 `Dialog.confirm`，不能一步执行。
3. 动作项的 `onClick` 要负责关闭面板（或依赖 `closeOnAction`），漏了会出现「点了没反应」的观感。
4. 动作数量超过 6 个时面板需要滚动，滚动区与遮罩点击容易冲突，建议精简到 5 个以内。
5. `extra` 里要回显当前操作对象（订单号、联系人），避免用户在长列表里点错行。
6. 面板底部要留安全区，`ActionSheet` 通常自带，但自定义内容区时需自行加 `env(safe-area-inset-bottom)`。
7. 打开时锁背景滚动，关闭后恢复；面板内有滚动区时尤其要注意手势抢占。
8. 不要用 `ActionSheet` 做「信息展示」，它按设计会在选择后关闭，展示型内容会被用户错过。

## 反例
```tsx
// 错误：危险动作没有 danger 标记也没有二次确认；onClick 里忘记关面板
<ActionSheet
  visible
  actions={[{ key: 'del', text: '删除', onClick: () => api.remove(id) }]}
/>
```

## 示例
```tsx
import { ActionSheet, Dialog, Toast } from 'antd-mobile';
import { useState } from 'react';

export function RowMore({ orderId }: { orderId: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <span onClick={() => setOpen(true)}>更多</span>

      <ActionSheet
        visible={open}
        extra={`订单 ${orderId}`}
        onClose={() => setOpen(false)}
        actions={[
          { key: 'copy', text: '复制订单号', onClick: () => api.copy(orderId) },
          {
            key: 'delete',
            text: '删除订单',
            danger: true,           // 危险动作标红
            onClick: () => {
              // 危险动作仍要二次确认，不能一步执行
              Dialog.confirm({
                content: '删除后订单记录不可恢复，确认删除？',
                onConfirm: async () => {
                  await api.remove(orderId);
                  Toast.show({ content: '已删除', duration: 2000 });
                },
              });
            },
          },
        ]}
      />
    </>
  );
}
```
