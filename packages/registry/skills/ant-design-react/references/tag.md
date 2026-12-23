---
skill: ant-design-react
title: Tag
category: 数据展示
names: [Tag, Tag.CheckableTag]
summary: 状态与分类标记的小色块，支持预设色、可关闭与可选中的可交互标签
---

# `Tag` / `Tag.CheckableTag`

> 返回目录：[index.md](../index.md)

## 用途
用小色块标注状态或分类，例如订单状态、日志级别、兴趣标签。视觉上是带浅色背景与描边的小圆角块，可关闭、可选中，也可作为筛选条里的可点选项。

## 何时使用 / 何时不用
- 用：用颜色区分状态（成功/失败/进行中）。
- 用：分类标签，需要用户可删除（`closable`）。
- 用：筛选条里的多选标签（`CheckableTag`）。
- 不用：需要表达数值的强弱 → 用 `Badge`。
- 不用：需要点击展开操作菜单 → 用 `Dropdown` 包裹。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `color` | 预设色名或 `#hex` | 优先用预设色，深色主题自动适配 |
| `closable` + `onClose` | 显示关闭按钮 | 回调里必须自己从数据中移除 |
| `bordered` | 是否描边 | v5 默认 `true`，纯色块场景置 `false` |
| `icon` | 前置图标 | 图标与文字之间留 4px 间距 |
| `CheckableTag` 的 `checked` + `onChange` | 选中态 | 选中态需自己维护，组件不托管 |
| `visible`（已废弃） | 受控显隐 | 新代码直接条件渲染，不要用该属性 |

## 使用规范
1. 具名导入 `import { Tag } from 'antd'`，可选标签用 `Tag.CheckableTag` 属性访问。
2. `color` 用预设语义色（`success`/`error`/`processing`），写死 hex 在深色主题下会看不清。
3. `closable` 只是 UI，`onClose` 里必须真正从数据源删掉该项，否则标签会再次出现。
4. `CheckableTag` 不托管选中态，需要自己维护数组并处理取消选中。
5. 状态色要与文案一一对应，不要用同一个红色同时表示「失败」和「已取消」。
6. 标签数量多时只展示前 N 个，其余折叠成 `+3`，否则一行会撑爆布局。

## 反例
```tsx
// 错误：closable 但 onClose 不删数据，标签关不掉；状态色写死 hex，深色主题下对比度不足
<Tag closable color="#ff0000">失败</Tag>
```

## 示例
```tsx
import { Tag } from 'antd';
import { useState } from 'react';

const COLORS = ['magenta', 'red', 'orange', 'green', 'blue'] as const;
type Status = (typeof COLORS)[number];

export function StatusTags({ init }: { init: string[] }) {
  const [tags, setTags] = useState(init);
  return (
    <div>
      {tags.map((t, i) => (
        <Tag key={t} color={COLORS[i % COLORS.length] as Status}
          closable onClose={() => setTags((prev) => prev.filter((x) => x !== t))}>
          {t}
        </Tag>
      ))}
      {tags.length === 0 && <Tag onClick={() => setTags(init)}>恢复默认</Tag>}
    </div>
  );
}
```
