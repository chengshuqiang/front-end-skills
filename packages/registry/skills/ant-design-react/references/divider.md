---
skill: ant-design-react
title: Divider
category: 通用与布局
names: [Divider]
summary: 内容分隔线，用横线或竖线在区块之间建立视觉层级与阅读停顿
---

# `Divider`

> 返回目录：[index.md](../index.md)

## 用途
在区块之间插入一条分隔线，或用竖线分隔行内元素，例如表单分组之间、「标题 | 操作」。视觉上是一根浅色细线，可带居中的分组标题。

## 何时使用 / 何时不用
- 用：两个语义不同的区块之间需要一次明显停顿。
- 用：带标题的分组线（`children` + `orientation`）。
- 用：行内文字之间需要竖线分隔。
- 不用：只是想加间距 → 用 `Space` 或布局的 `gap`。
- 不用：卡片之间已经用间距区分 → 再加线会显得杂乱。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `type` | `horizontal` / `vertical` | `vertical` 只能用在 flex 行内 |
| `children` | 线上标题文案 | 传节点，`plain` 时字号更小 |
| `orientation` | `start` / `center` / `end` | 默认 `center`，表单分组常用 `start` |
| `orientationMargin` | 标题与边缘的距离 | 仅在 `orientation` 非 `center` 时生效 |
| `dashed` | 虚线样式 | 用于弱分隔（次要信息之间） |
| `plain` | 文字样式改为常规体 | 配合 `children` 使用 |

## 使用规范
1. 具名导入 `import { Divider } from 'antd'`，竖线分隔需在 `display: flex` 的父级中使用。
2. 不要把 `Divider` 当间距工具：上下留白用 `margin` 或 `Space`，线只是视觉提示。
3. `type="vertical"` 的高度由父容器决定，父级没有高度时会退化成一个小点。
4. 页面内分隔线数量控制在必要范围，同一区块内出现三条以上说明该改用卡片分组。
5. 深色背景下线色由 token 派生，不要写死 `#f0f0f0`，否则深色主题里线会发亮。
6. 带标题的分隔线用于表单分组时把 `orientation` 设为 `start` 并给 `orientationMargin={0}`。

## 反例
```tsx
// 错误：用 Divider 拉开间距（应交给 Space）；竖线放在非 flex 容器里高度塌陷
<Text>A</Text><Divider /><Text>B</Text>
```

## 示例
```tsx
import { Divider } from 'antd';

export function FormSections() {
  return (
    <div>
      <Divider orientation="start" orientationMargin={0}>基本信息</Divider>
      <p>名称、负责人、描述</p>
      <Divider dashed />
      <Divider orientation="start" orientationMargin={0} plain>高级设置</Divider>
      <p>仅管理员可修改</p>
    </div>
  );
}
```
