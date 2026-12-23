---
skill: ant-design-react
title: Alert
category: 反馈
names: [Alert]
summary: 页面内常驻的静态提示条，用于填写说明、风险告知与操作引导
---

# `Alert`

> 返回目录：[index.md](../index.md)

## 用途
把必须长期可见的信息固定在页面流里，例如表单填写说明、权限不足的风险告知、上线公告。视觉上是带语义色背景与图标的横条，可挂一个动作按钮。

## 何时使用 / 何时不用
- 用：说明需要用户反复回看（数据口径、校验规则）。
- 用：异常需要常驻提醒，但不阻断当前操作。
- 用：提示条上要带一个动作（去升级、看文档）。
- 不用：一闪而过的操作结果 → 用 `message`。
- 不用：需要确认才能继续 → 用 `Modal.confirm` 或 `Popconfirm`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `type` | `success` / `info` / `warning` / `error` | 默认 `info`，语义色由 token 派生 |
| `message` | 主文案，一行短句 | 必填，不要塞整段长文 |
| `description` | 补充说明，可传节点 | 与 `message` 同现时字号变小 |
| `showIcon` | 是否展示语义图标 | 默认 `false`；`banner` 下为 `true` |
| `closable` + `onClose` | 关闭按钮与回调 | 组件不记忆关闭态，需外部 state |
| `action` | 提示条内动作区 | 只放一个主操作，链接优先 |
| `banner` | 顶部通栏样式 | 只用于页面最顶部的全局公告 |

## 使用规范
1. 具名导入 `import { Alert } from 'antd'`，不深引 `antd/es/alert`，否则 tree shaking 与主题接管失效。
2. `closable` 只是 UI：关闭后必须自己置 false 才会消失，需要跨会话记忆再落 localStorage。
3. `type` 表达语义而非配色：`error` 表示需立刻处理，`warning` 表示有风险但可继续。
4. 文案写清「发生了什么 + 该怎么办」，不要只写「请求失败」。
5. 深色主题下不要自写背景色，用 `theme.useToken()` 的 `colorWarningBg` 等派生。
6. StrictMode 下 `onClose` 可能触发两次，回调用幂等写法（只置状态、不发请求）。

## 反例
```tsx
// 错误：closable 但没有受控关闭，点击后提示条不会消失
<Alert type="error" message="失败" closable />
```

## 示例
```tsx
import { useState } from 'react';
import { Alert, Button } from 'antd';

export function QuotaAlert() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <Alert
      type="warning"
      showIcon
      closable
      message="本月调用量已达 92%"
      description="超出配额后接口返回 429，请提前扩容。"
      onClose={() => setVisible(false)}
      action={<Button size="small" type="primary">去扩容</Button>}
    />
  );
}
```
