---
skill: ant-design-react
title: Space
category: 通用与布局
names: [Space]
summary: 统一间距的排列容器，用于按钮组、标签组等需要等距间隔的元素
---

# `Space`

> 返回目录：[index.md](../index.md)

## 用途
把若干元素按统一间距排列，例如表单底部的按钮组、工具栏的筛选项。视觉上是一行（或一列）带固定间隔的元素，间距由 token 决定而不是手写 margin。

## 何时使用 / 何时不用
- 用：多个按钮/标签需要统一间距。
- 用：需要横向或纵向排列且间距一致。
- 用：需要自动换行（`wrap`）。
- 不用：只需要单方向间隔且要精细控制 → 用 `Flex` 的 `gap`。
- 不用：需要拼成无间隙控件组 → 用 `Space.Compact`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `direction` | `horizontal` / `vertical` | 纵向时 `align` 语义变为水平对齐 |
| `size` | `small` / `middle` / `large` / 数字 | 用 token 档位，不要混用自定义数字 |
| `wrap` | 溢出时自动换行 | 工具栏和标签组建议开启 |
| `split` | 元素之间的分隔节点 | 分隔符也算一个 flex 子项 |
| `align` | `start` / `end` / `center` / `baseline` | 文字与按钮混排时用 `baseline` |
| `Space.Compact` | 无间距的组合容器 | 与 `Space` 是不同组件，别混用 |

## 使用规范
1. 具名导入 `import { Space } from 'antd'`，组合容器用 `Space.Compact` 属性访问。
2. 用 `size` 统一间距，不要在子元素上写 `marginRight`，两套间距会叠加出奇怪的空隙。
3. `Space` 会给每个子项包一层 `div`，需要严格 flex 布局的地方改用手写 `gap`。
4. 文字与按钮混排时设 `align="center"`，默认 `align` 会让基线错位。
5. `split` 里放 `Divider type="vertical"` 时不要额外加间距，否则分隔符两侧会过宽。
6. 子元素数量多且会换行时开 `wrap`，否则窄屏会横向溢出。

## 反例
```tsx
// 错误：子元素自己写 margin 又叠加 Space 的间距；长工具栏没开 wrap 在窄屏溢出
<Space><Button style={{ marginRight: 8 }}>保存</Button><Button>取消</Button></Space>
```

## 示例
```tsx
import { Button, Space } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';

export function Toolbar({ onAdd, onBatchDelete, count }: {
  onAdd: () => void;
  onBatchDelete: () => void;
  count: number;
}) {
  return (
    <Space size="middle" wrap align="center">
      <Button type="primary" icon={<PlusOutlined />} onClick={onAdd}>新建</Button>
      <Button danger disabled={count === 0} icon={<DeleteOutlined />} onClick={onBatchDelete}>
        批量删除（{count}）
      </Button>
    </Space>
  );
}
```
