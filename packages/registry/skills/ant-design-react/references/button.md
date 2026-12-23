---
skill: ant-design-react
title: Button
category: 通用与布局
names: [Button]
summary: 触发单一动作的基础控件，用类型与危险态表达操作主次与风险
---

# `Button`

> 返回目录：[index.md](../index.md)

## 用途
触发一个明确动作，例如提交、保存、取消。视觉上是带背景与文字的圆角控件，通过 `type`、`danger`、`size` 表达操作的主次与风险，可带图标与加载态。

## 何时使用 / 何时不用
- 用：提交表单、触发请求、打开弹窗。
- 用：需要表达主次（一个主按钮 + 若干次按钮）。
- 用：异步动作需要 loading 防重复提交。
- 不用：页面跳转有语义地址 → 用 `Typography.Link` 或 `<a>`。
- 不用：少量互斥选项切换 → 用 `Segmented` 或 `Radio.Group`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `type` | `primary` / `default` / `dashed` / `text` / `link` | 一屏只保留一个 `primary` |
| `danger` | 危险操作标红 | 删除类必须配二次确认 |
| `htmlType` | `button` / `submit` / `reset` | 表单提交必须显式写 `submit` |
| `loading` | 加载态并禁止点击 | 异步动作期间必须置 true |
| `icon` | 前置图标 | 纯图标按钮要配 `Tooltip` |
| `disabled` / `ghost` | 禁用 / 透明背景 | 禁用态不可用 `Tooltip` 包裹提示 |

## 使用规范
1. 具名导入 `import { Button } from 'antd'`，图标从 `@ant-design/icons` 具名引入，避免整包。
2. 表单里的提交按钮写 `htmlType="submit"`，用 `onClick` 手动提交会绕过 `Form` 的校验流程。
3. 异步动作期间必须 `loading`，只 `disabled` 会让用户不知道正在处理而重复点击。
4. 一屏只保留一个 `primary`：多个主按钮等于没有主按钮。
5. 纯图标按钮必须有 `aria-label` 或 `Tooltip`，否则读屏与新手都无法理解。
6. 危险操作要 `danger` + 二次确认（`Popconfirm`/`Modal.confirm`），并且不要放在主按钮位置。

## 反例
```tsx
// 错误：表单里用 onClick 手动提交绕过校验；删除按钮既不是 danger 也没有二次确认
<Form><Button onClick={submit}>保存</Button><Button onClick={remove}>删除</Button></Form>
```

## 示例
```tsx
import { Button, Space } from 'antd';
import { useState } from 'react';

export function SaveBar({ onSave, onReset }: {
  onSave: () => Promise<void>;
  onReset: () => void;
}) {
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave().finally(() => setSaving(false));
  }

  return (
    <Space>
      <Button type="primary" loading={saving} onClick={handleSave}>保存</Button>
      <Button onClick={onReset}>重置</Button>
    </Space>
  );
}
```
