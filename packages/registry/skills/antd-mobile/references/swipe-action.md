---
skill: antd-mobile
title: SwipeAction
category: 反馈
names: [SwipeAction]
summary: 列表行左右滑动露出操作按钮，删除必须二次确认
---

# `SwipeAction`

> 返回目录：[index.md](../index.md)

## 用途
包裹列表行，左滑或右滑后露出操作按钮（删除、置顶、标记已读），是列表行内次级操作的标准方案。相比在行内塞多个按钮，滑动操作不占用行宽，视觉更干净。它自带手势判定与自动回弹，避免手写 `touchmove` 位移逻辑。

## 何时使用 / 何时不用
- 用：消息列表左滑删除 / 置顶。
- 用：订单列表左滑取消、右滑查看详情。
- 用：收件箱类的批量操作入口。
- 不用：操作需要常驻可见（主要操作），放在行内 `extra` 或底部操作栏。
- 不用：一屏内大量行都需要暴露操作（如审批列表的通过 / 驳回），改用行内按钮，滑动发现成本太高。
- 不用：横向滑动会与页面其他手势冲突的场景（如页面本身可横滑切换 Tab）。
- 不用：桌面端场景，鼠标滑动不直观，改用 `Table` 的行操作列。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `leftActions` / `rightActions` | 两侧动作数组，含 `key` / `text` / `color` / `onClick` | 一个方向只放 1~2 个动作，超过会挤 |
| `closeOnAction` | 点击动作后自动收起 | 需二次确认时应关闭此项，等确认结果再收起 |
| `onAction` | 统一动作回调 | 与单项 `onClick` 二选一 |
| `closeOnTouchOutside` | 点击外部是否收起 | 建议开启，避免多行同时展开 |
| `children` | 被包裹的行内容 | 通常是一个 `List.Item` |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则滑动位移、动作区背景色与回弹动画全部失效，行不会动。
2. 删除类动作必须二次确认（`Dialog.confirm`），滑动误触率远高于点击，一步删除会造成真实数据损失。
3. 一个方向最多 2 个动作，动作文案 2~3 个字；文字过长会让动作区占满行宽，用户看不到内容。
4. 同一时刻只允许一行展开：打开新行时关闭其他行（受控管理或依赖 `closeOnTouchOutside`）。
5. 滑动与页面横向滚动会抢手势：行内有横向滚动组件时慎用，或限制只在行内容区左滑。
6. 删除后要把该行从列表中移除并保持滚动位置，不要整页刷新导致用户丢失浏览位置。
7. 点击动作后要收起动作区（`closeOnAction`），否则动作区留在页面上影响后续操作。
8. 动作区按钮高度与行高一致，行内容高度不固定时（多行描述）注意按钮垂直居中。

## 反例
```tsx
// 错误：滑动直接删除不确认；一个方向塞了 4 个动作
<SwipeAction rightActions={[
  { key: 'a', text: '删除' , onClick: () => api.remove(id) },
  { key: 'b', text: '置顶' },
  { key: 'c', text: '标记已读' },
  { key: 'd', text: '分享' },
]}>
  <List.Item>{title}</List.Item>
</SwipeAction>
```

## 示例
```tsx
import { Dialog, List, SwipeAction, Toast } from 'antd-mobile';

interface Msg { id: string; title: string }

export function MessageRow({ msg, onRemove }: { msg: Msg; onRemove: (id: string) => void }) {
  return (
    <SwipeAction
      closeOnAction
      closeOnTouchOutside
      rightActions={[
        {
          key: 'top',
          text: '置顶',
          color: 'primary',
          onClick: () => Toast.show({ content: '已置顶', duration: 1500 }),
        },
        {
          key: 'delete',
          text: '删除',
          color: 'danger',
          onClick: () => {
            // 滑动误触概率高，删除必须二次确认
            Dialog.confirm({
              content: '删除后无法恢复，确认删除这条消息？',
              onConfirm: async () => {
                await api.removeMsg(msg.id);
                onRemove(msg.id);   // 局部移除，保持滚动位置
              },
            });
          },
        },
      ]}
    >
      <List.Item>{msg.title}</List.Item>
    </SwipeAction>
  );
}
```
