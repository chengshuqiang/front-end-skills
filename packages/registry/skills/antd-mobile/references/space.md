---
skill: antd-mobile
title: Space
category: 布局
names: [Space]
summary: 统一控制子元素间距与对齐，替代空 div 与连续 br
---

# `Space`

> 返回目录：[index.md](../index.md)

## 用途
为相邻元素提供一致的间距与对齐方式，避免在页面里堆 `<br />`、空 `div` 或给每个子元素写 `margin`。移动端最常见的场景是按钮组纵向排列、标签横向排列、图标与文字组合。它让间距变成一份声明式的配置，改设计稿时只改一处。

## 何时使用 / 何时不用
- 用：两个及以上按钮需要固定间距（纵向排列的主次按钮）。
- 用：一行标签 / 徽标需要等间距并允许换行。
- 用：图标 + 文案 + 数值的横向组合，需要垂直居中对齐。
- 不用：单个子元素或子元素数量动态且需要复杂布局，直接用 `flex` 容器。
- 不用：网格状排列（宫格）用 `Grid`，`Space` 处理不了等宽换行。
- 不用：列表行内间距，`List.Item` 已有内边距规范。
- 不用：桌面端 `antd` 的 `Space` 与本站 `Space` 在同页混用，`size` 语义不同。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `direction` | `horizontal` / `vertical` | 默认 `horizontal`；纵向按钮组用 `vertical` |
| `align` | `start` / `end` / `center` / `baseline` | 图标与文字对齐用 `center` |
| `justify` | `start` / `end` / `center` / `between` / `around` / `evenly` | 需要撑开布局时配合 `block` 使用 |
| `wrap` | 是否允许换行 | 标签流式排列时开启 |
| `block` | 是否块级占满一行 | 纵向按钮组必须开启，否则宽度随内容收缩 |
| `gap` | 间距（以安装版本支持为准） | 部分版本用 `--gap` 自定义属性，间距口径以安装版本为准 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则 `Space` 的对齐样式与间距变量可能不生效。
2. 纵向按钮组必须加 `block`，否则 `Button` 会按内容宽度排，视觉参差。
3. 使用 `wrap` 时子元素宽度要可计算，含 `flex: 1` 的自适应子项与换行会冲突，容易挤出容器。
4. `Space` 只负责间距，不要再给子元素写 `margin`，否则间距叠加难以维护。
5. 嵌套不超过两层，嵌套三层说明布局该拆成独立组件或改用 `Grid`。
6. 顶部 / 底部安全区不归 `Space` 管，固定区域仍要单独加 `env(safe-area-inset-bottom)`。
7. 子元素是图标时，用 `align="center"` 让图标垂直居中，不要靠 `vertical-align` 微调。

## 反例
```tsx
{/* 错误：用空 div 和 br 撑间距；纵向按钮组没加 block，宽度参差 */}
<div>
  <Button>取消</Button>
  <div style={{ height: 16 }} />
  <br />
  <Button>确定</Button>
</div>
```

## 示例
```tsx
import { Button, Space, Tag } from 'antd-mobile';

export function ActionPanel({ tags, onCancel, onConfirm }: {
  tags: string[];
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div style={{ padding: 16 }}>
      {/* 标签流式排列，允许换行并垂直居中 */}
      <Space wrap align="center">
        {tags.map((t) => (
          <Tag key={t} color="primary" fill="outline">{t}</Tag>
        ))}
      </Space>

      {/* 纵向按钮组：block 撑满，主操作在上 */}
      <Space direction="vertical" block style={{ marginTop: 16 }}>
        <Button block color="primary" size="large" onClick={onConfirm}>确认提交</Button>
        <Button block fill="outline" onClick={onCancel}>取消</Button>
      </Space>
    </div>
  );
}
```
