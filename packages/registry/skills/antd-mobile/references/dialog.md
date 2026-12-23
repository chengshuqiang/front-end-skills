---
skill: antd-mobile
title: Dialog
category: 反馈
names: [Dialog]
summary: 二次确认与强提示弹窗，visible 受控或用 Dialog.confirm 命令式调用
---

# `Dialog`

> 返回目录：[index.md](../index.md)

## 用途
承载需要用户明确应答的强提示：二次确认（删除、退出、放弃修改）、重要通知（余额不足、账号异常）。它提供标题、内容与动作按钮的标准结构，并有受控（`<Dialog visible>`）与命令式（`Dialog.confirm` / `Dialog.alert`）两种用法。命令式更适合散落在业务回调里的确认场景。

## 何时使用 / 何时不用
- 用：破坏性操作的二次确认（删除订单、清空缓存）。
- 用：重要状态提示，需要用户点「知道了」才能继续。
- 用：确认回调需要异步执行并可展示 loading（`onConfirm` 返回 Promise）。
- 不用：轻量结果反馈（已复制、已保存），改用 `Toast`。
- 不用：自定义内容较多的浮层（筛选、选择器），改用 `Popup`。
- 不用：底部动作列表（多个操作项），改用 `ActionSheet`。
- 不用：内容非常长（协议全文），改用独立页面或 `Popup` 滚动查看。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `visible` | 是否显示（受控） | 受控用法配 `onClose` |
| `title` / `content` | 标题与正文 | 正文要写清后果，避免「确定要删除吗」这类模糊文案 |
| `actions` | 按钮数组，含 `key` / `text` / `danger` / `bold` / `onClick` | 命令式 confirm 的两按钮即由此生成 |
| `closeOnAction` | 点击按钮后自动关闭 | 异步确认场景要关闭此行为或手动控制 |
| `onClose` | 关闭回调 | 必须处理，否则受控弹窗关不掉 |
| `closeOnMaskClick` | 是否允许点遮罩关闭 | 强确认建议关闭，避免误触绕过确认 |
| `confirmText` / `cancelText` | 命令式确认 / 取消按钮文案 | 具体支持情况以安装版本为准；不支持时用 `actions` 自定义 |
| `bodyStyle` | 内容区样式 | 只用于间距微调，不要写死高度 |
| `afterClose` | 关闭动画结束 | 用于重置表单或恢复滚动 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则对话框的圆角、按钮分隔线与遮罩动画全部失效。
2. 命令式 `Dialog.confirm` 的 `onConfirm` 返回 Promise 时确认按钮自动进入 loading，成功后才关闭；不要在 `onConfirm` 里既发请求又手动关弹窗。
3. `onConfirm` 里必须 `try/catch`（或让异常向上抛由组件处理），静默吞异常会让用户以为操作成功。
4. 文案要写清后果与不可逆性（「删除后订单不可恢复」），只说「确定吗」会让用户误判风险。
5. 受控用法必须在 `onClose` 里把 `visible` 置 false，否则弹窗无法关闭。
6. 同一时刻只弹一个 `Dialog`：连续触发会叠多层遮罩，用户需要点很多次才能回到页面。
7. `Dialog` 渲染在 `body` 下，主题来自根节点 `ConfigProvider`；局部主题不生效。
8. 危险操作的确认按钮用 `danger` 样式的 `actions`（或命令式 `confirmText` + 自定义 `actions`），让用户视觉上区分。

## 反例
```tsx
// 错误：onConfirm 里静默吞异常，用户以为删除成功；文案没说明后果
Dialog.confirm({
  content: '确定要删除吗？',
  onConfirm: async () => {
    await api.remove(id).catch(() => {});   // 异常被吞掉
  },
});
```

## 示例
```tsx
import { Dialog, List, Toast } from 'antd-mobile';

export function OrderActions({ id }: { id: string }) {
  async function remove() {
    // onConfirm 返回 Promise：组件自动 loading，成功后才关闭
    await Dialog.confirm({
      title: '删除订单',
      content: '删除后订单记录与发票信息不可恢复，请确认',
      confirmText: '确认删除',
      onConfirm: async () => {
        try {
          await api.removeOrder(id);
          Toast.show({ content: '已删除', duration: 2000 });
        } catch (e) {
          // 不要静默吞异常：提示后重新抛出，让弹窗保持打开
          Toast.show({ content: '删除失败，请重试', duration: 2000 });
          throw e;
        }
      },
    });
  }

  return (
    <List>
      <List.Item onClick={remove} arrow>删除订单</List.Item>
    </List>
  );
}
```
