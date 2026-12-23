---
skill: ant-design-react
title: Switch
category: 数据录入
names: [Switch]
summary: 立即生效的二元开关，用于启用停用、开关类配置的即时切换
---

# `Switch`

> 返回目录：[index.md](../index.md)

## 用途
切换一个只有两态的设置，例如启用/停用、公开/私密。视觉上是带圆点的滑轨，点击立刻改变状态，通常伴随一次立即生效的接口调用。

## 何时使用 / 何时不用
- 用：修改后立即生效，不需要再点「保存」。
- 用：状态语义明确（开=启用），文案可内嵌。
- 用：列表行内的状态切换（带 `loading` 防重复点）。
- 不用：修改需要随表单一起提交 → 用 `Checkbox`。
- 不用：需要在两段文案间切换视图 → 用 `Segmented`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `checked` + `onChange(checked)` | 受控值，回调直接是布尔 | 不是 `e.target.checked`，别照抄 `Checkbox` |
| `loading` | 请求中的加载态 | 请求期间必须置 true 防连点 |
| `checkedChildren` / `unCheckedChildren` | 内嵌文案或图标 | 文案控制在 2 字以内 |
| `size` | `default` / `small` | 表格行内用 `small` |
| `disabled` | 禁用切换 | 无权限时用 `disabled` 而非隐藏 |

## 使用规范
1. 具名导入 `import { Switch } from 'antd'`，内嵌图标从 `@ant-design/icons` 具名引入。
2. `onChange` 直接给布尔值，不要写成 `e.target.checked`，那会拿到 `undefined`。
3. 接口成功后再更新 `checked`，失败要回滚并给 `message.error`，否则界面与后端状态不一致。
4. 请求期间同步置 `loading`，否则用户连点会发出多次互斥请求，最终状态取决于返回顺序。
5. 无权限时用 `disabled` 保留可见性，直接隐藏会让用户找不到功能。
6. 需要二次确认的危险开关（如「关闭审计」）改成 `Popconfirm` 包裹或改用 `Checkbox` + 提交。

## 反例
```tsx
// 错误：onChange 取 e.target.checked；先改 UI 再请求，失败后状态与后端不一致
<Switch checked={enabled} onChange={(e) => { setEnabled(e.target.checked); save(); }} />
```

## 示例
```tsx
import { Switch, message } from 'antd';
import { useState } from 'react';

export function EnableSwitch({ id, initial }: { id: string; initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [loading, setLoading] = useState(false);

  async function toggle(next: boolean) {
    setLoading(true);
    try {
      await fetch(`/api/items/${id}/enable`, { method: 'POST', body: JSON.stringify({ enabled: next }) });
      setOn(next);
    } catch {
      message.error('切换失败，请重试');
    } finally {
      setLoading(false);
    }
  }

  return <Switch checked={on} loading={loading} checkedChildren="启用" unCheckedChildren="停用" onChange={toggle} />;
}
```
