---
skill: ant-design-react
title: Tooltip
category: 数据展示
names: [Tooltip]
summary: 一行文字提示气泡，用于图标释义、截断文本补全与简洁操作说明
---

# `Tooltip`

> 返回目录：[index.md](../index.md)

## 用途
在鼠标悬浮时显示一句简短说明，例如图标按钮的含义、被截断文本的完整内容。视觉上是贴近触发元素的深色小气泡，带一个小箭头。

## 何时使用 / 何时不用
- 用：图标按钮需要文字解释（无文字按钮必须有）。
- 用：表格单元里被省略的文本需要悬浮看全。
- 用：表单标签需要一句补充说明。
- 不用：需要放按钮或表单 → 用 `Popover`。
- 不用：内容必须让用户看到 → 直接写在页面上。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `title` | 提示内容 | 为空（`''`/`null`）时不显示气泡 |
| `placement` | 12 个方位 | 靠视口边缘会自动翻转 |
| `trigger` | `hover` / `focus` / `click` | 表单控件用 `focus` 更友好 |
| `arrow` | 是否显示箭头 | 默认 `true`，可用 `pointAtCenter` |
| `mouseEnterDelay` | 悬浮延迟（秒） | 默认 `0.1`，密集列表中可调大 |
| `styles.root` / `overlayStyle` | 气泡样式 | 长文本用 `maxWidth: 300` 自动换行 |

## 使用规范
1. 具名导入 `import { Tooltip } from 'antd'`，包裹的子元素必须能接收 ref（原生元素或 forwardRef 组件）。
2. 内容只写一句话，超过两行改用 `Popover`，气泡里塞长文案可读性极差。
3. 纯图标的可点击元素必须配 `Tooltip` 或 `aria-label`，否则可访问性与可用性都不合格。
4. 移动端没有 hover，关键信息不能只依赖 `Tooltip`，要直接展示。
5. `title` 为空串时气泡不显示，可用 `title={text || null}` 避免出现空白气泡。
6. 悬浮层挂到 `body`，在 `overflow: hidden` 容器里被裁切时用 `getPopupContainer`。

## 反例
```tsx
// 错误：给 disabled 的 Button 包 Tooltip 不生效；气泡里放了可点击按钮
<Tooltip title={<a onClick={go}>查看</a>}><Button disabled>提交</Button></Tooltip>
```

## 示例
```tsx
import { Tooltip, Typography } from 'antd';

export function EllipsisCell({ text }: { text: string }) {
  return (
    <Tooltip title={text} placement="topLeft" styles={{ root: { maxWidth: 320 } }}>
      <Typography.Text style={{ maxWidth: 180 }} ellipsis>
        {text}
      </Typography.Text>
    </Tooltip>
  );
}
```
