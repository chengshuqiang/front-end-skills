---
skill: ant-design-react
title: Popover
category: 数据展示
names: [Popover]
summary: 富内容气泡浮层，用于承载说明详情、小型表单与操作菜单以外的信息
---

# `Popover`

> 返回目录：[index.md](../index.md)

## 用途
在触发元素旁弹出带标题与富内容的气泡卡片，例如字段说明、快捷设置、成员信息卡。视觉上是带箭头的小浮层，点击外部自动关闭。

## 何时使用 / 何时不用
- 用：内容超过一行文字，需要标题 + 多段说明。
- 用：需要放交互内容（开关、小表单、链接列表）。
- 用：信息是辅助性的，不阻断当前操作。
- 不用：只有一行纯文案 → 用 `Tooltip`。
- 不用：内容很多需要滚动 → 用 `Drawer` 或 `Modal`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `content` | 浮层主体内容 | 可传节点，注意宽度别超过 400px |
| `title` | 浮层标题 | 省略时只有内容区 |
| `trigger` | `hover` / `click` / `focus` | 含交互内容时用 `click` |
| `open` + `onOpenChange` | 受控显隐 | 受控后必须写回，否则关不掉 |
| `placement` | 12 个方位 | 靠近视口边缘会自动翻转 |
| `arrow` | 是否显示箭头 | 默认 `true`，可用 `{ pointAtCenter: true }` |

## 使用规范
1. 具名导入 `import { Popover } from 'antd'`，复杂内容用独立组件再传入 `content`。
2. 内容里有表单或按钮时用 `trigger="click"`，`hover` 在移动端和触控板下极难操作。
3. 受控 `open` 必须配 `onOpenChange` 写回，只给 `open` 会让浮层无法关闭。
4. 浮层内的输入框在点击时应保持打开：给 `content` 外层加 `onClick={(e) => e.stopPropagation()}`。
5. `content` 只放辅助信息，不要放必须完成的操作（放 `Modal` 更合适）。
6. 浮层默认挂到 `body`，被 `overflow: hidden` 的容器裁切时用 `getPopupContainer` 指向容器。

## 反例
```tsx
// 错误：只给 open 不给 onOpenChange，浮层打开后点哪都关不掉
<Popover open title="说明" content={<p>...</p>} />
```

## 示例
```tsx
import { Popover, Switch, Typography } from 'antd';
import { useState } from 'react';

export function SettingPopover({ dense, onChange }: { dense: boolean; onChange: (v: boolean) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      trigger="click"
      title="显示设置"
      open={open}
      onOpenChange={setOpen}
      content={
        <div onClick={(e) => e.stopPropagation()} style={{ width: 220 }}>
          <Typography.Text>紧凑模式</Typography.Text>
          <Switch size="small" checked={dense} onChange={onChange} style={{ float: 'right' }} />
        </div>
      }
    >
      <a>显示设置</a>
    </Popover>
  );
}
```
