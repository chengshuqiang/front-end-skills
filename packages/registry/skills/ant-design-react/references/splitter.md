---
skill: ant-design-react
title: Splitter
category: 通用与布局
names: [Splitter, Splitter.Panel]
summary: 可拖拽的分栏布局，用于编辑器、对比页与需要用户自定宽度的面板
---

# `Splitter` / `Splitter.Panel`

> 返回目录：[index.md](../index.md)

## 用途
把区域拆成可拖拽调宽的多栏，例如左侧目录 + 右侧预览、代码编辑器分栏。视觉上是两栏之间有一根可拖动的分隔条，支持最小宽度与折叠。

## 何时使用 / 何时不用
- 用：用户需要自定义各栏宽度（编辑器、对比视图）。
- 用：需要多栏且栏宽比例可保存。
- 用：需要折叠某一栏（`collapsible`）。
- 不用：固定比例分栏 → 用 `Row` / `Col`。
- 不用：移动端表格类布局 → 用栅格响应式列数。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `layout` | `horizontal` / `vertical` | 默认 `horizontal` |
| `Panel` 的 `size` | 数字（px）或百分比字符串 | 只在首尾面板上设置更稳定 |
| `Panel` 的 `min` / `max` | 最小/最大尺寸 | 必须给 `min`，否则可拖到 0 宽 |
| `Panel` 的 `collapsible` | 允许折叠 | 折叠后需要外部按钮恢复 |
| `onResize(sizes)` | 拖拽中回调 | 高频触发，不要在此请求数据 |
| `onResizeEnd(sizes)` | 拖拽结束回调 | 在这里持久化宽度到本地存储 |

## 使用规范
1. 具名导入 `import { Splitter } from 'antd'`，面板用 `Splitter.Panel` 属性访问。
2. 每个 `Panel` 都要给 `min`，否则用户可以把面板拖到 0 宽再也抓不回来。
3. 宽度持久化放在 `onResizeEnd`，`onResize` 里写 `localStorage` 会造成拖拽卡顿。
4. 面板内容需要 `overflow: auto` 并设置自身高度，否则内容变长会把整页撑开。
5. 折叠用 `collapsible` 后必须提供恢复入口（按钮或快捷键），否则只能刷新页面。
6. 移动端把 `layout` 切为 `vertical`，横向分栏在窄屏无法操作。

## 反例
```tsx
// 错误：Panel 没给 min，可被拖到 0 宽；在 onResize 里写 localStorage 导致拖拽卡顿
<Splitter onResize={(s) => localStorage.setItem('w', JSON.stringify(s))}>
  <Splitter.Panel>左</Splitter.Panel><Splitter.Panel>右</Splitter.Panel>
</Splitter>
```

## 示例
```tsx
import { Splitter } from 'antd';
import { useState } from 'react';

export function CodeView({ tree, editor }: { tree: React.ReactNode; editor: React.ReactNode }) {
  const [sizes, setSizes] = useState<number[]>([25, 75]);
  return (
    <Splitter style={{ height: 480 }} onResizeEnd={(next) => setSizes(next)}>
      <Splitter.Panel size={`${sizes[0]}%`} min="15%" max="50%" collapsible>
        <div style={{ height: '100%', overflow: 'auto', padding: 12 }}>{tree}</div>
      </Splitter.Panel>
      <Splitter.Panel min="30%">
        <div style={{ height: '100%', overflow: 'auto', padding: 12 }}>{editor}</div>
      </Splitter.Panel>
    </Splitter>
  );
}
```
