---
skill: antd-mobile
title: Dialog.alert({ content })
category: 命令式 API
names: [Dialog.alert({ content })]
summary: 单按钮强提示弹窗，用于必须让用户知晓的规则与错误详情
---

# `Dialog.alert({ content })`

> 返回目录：[index.md](../index.md)

## 用途
弹出一个只有一个按钮的提示框，用户点「知道了」后才继续。相比 `Toast`，它强制中断流程，因此适合「用户必须知道」的信息：规则说明、错误详情、账号异常、审核不通过原因。它解决的是「提示一闪而过，用户没看到」的问题。

## 何时使用 / 何时不用
- 用：需要用户确认已知晓的重要提示（风控提醒、实名要求）。
- 用：错误详情较长，Toast 放不下。
- 用：审核 / 校验不通过的具体原因说明。
- 不用：轻量操作结果，改用 `Toast`。
- 不用：需要用户做选择（继续 / 取消），改用 `Dialog.confirm`。
- 不用：纯展示的长文本（协议），改用独立页面或 `Popup` 滚动查看。
- 不用：在循环或渲染函数里调用，会连续弹出多层弹窗。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `content` | 提示正文 | 必填，说明「发生了什么 + 该怎么做」 |
| `title` | 标题 | 不超过 12 字，可与正文分工 |
| `confirmText` | 按钮文案 | 用明确动词（「我知道了」「去实名」），避免「确定」 |
| `onConfirm` | 点击按钮回调 | 在这里做跳转或埋点，弹窗会自动关闭 |
| `closeOnAction` | 点击按钮后关闭 | 需要跳转前保持弹窗时可关闭 |
| `image` | 顶部图片 | 用于预警类视觉强化（以安装版本为准） |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则弹窗圆角、按钮分隔线与遮罩动画失效。
2. 文案必须包含「下一步该做什么」，只有一句「操作失败」的 alert 等于浪费用户一次打断。
3. 不要用 `alert` 做选择：只有一个按钮，用户无法拒绝，需要拒绝路径时改用 `Dialog.confirm`。
4. 触发点要唯一：不要在列表渲染或轮询回调里调用，否则会连续叠多层弹窗，用户要连点多次才能退出。
5. 一屏内最多一个 alert，多个提示应合并文案或改为页面内 `NoticeBar`。
6. 渲染到 `body` 下，主题取根节点 `ConfigProvider`；局部主题不生效。
7. `onConfirm` 里做跳转时注意弹窗关闭动画与路由切换的时序，必要时用 `afterClose` 触发导航。
8. 风控 / 合规类提示要保留埋点，便于回溯用户是否已知晓。

## 反例
```tsx
// 错误：在渲染函数里调用，每次重渲染都弹一层；文案没有下一步指引
{errorCount > 0 && Dialog.alert({ content: '操作失败' })}
```

## 示例
```tsx
import { Dialog } from 'antd-mobile';
import { useNavigate } from 'react-router-dom';

export function useRealNameGuard() {
  const navigate = useNavigate();

  return function guard(verified: boolean): boolean {
    if (verified) return true;

    // 一个按钮的强提示：说明原因 + 给出下一步
    Dialog.alert({
      title: '需要完成实名认证',
      content: '根据监管要求，提现前需完成实名认证。认证通常 1 分钟内完成，通过后可直接返回继续操作。',
      confirmText: '去认证',
      onConfirm: () => navigate('/realname'),
    });
    return false;
  };
}
```
