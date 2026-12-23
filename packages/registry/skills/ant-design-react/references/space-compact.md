---
skill: ant-design-react
title: Space.Compact
category: 通用与布局
names: [Space.Compact]
summary: 紧贴组合容器，把输入框、下拉与按钮拼成一个无间隙的控件组
---

# `Space.Compact`

> 返回目录：[index.md](../index.md)

## 用途
把多个控件拼成一组无间隙的整体，例如「输入框 + 搜索按钮」「前置下拉 + 输入框」。视觉上相邻控件共用边框与圆角，只有首尾两端带圆角。

## 何时使用 / 何时不用
- 用：搜索框与搜索按钮需要拼在一起。
- 用：前缀下拉（如协议）与输入框组合。
- 用：按钮组表达分段操作（`<Button>A</Button><Button>B</Button>`）。
- 不用：元素之间需要间距 → 用 `Space`。
- 不用：需要两端对齐的一行布局 → 用 `Flex`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `block` | 撑满父容器宽度 | 搜索栏场景常用 |
| `direction` | `horizontal` / `vertical` | 纵向组合用于堆叠输入框 |
| `size` | `small` / `middle` / `large` | 子控件会继承，不要单独改 |
| 子元素顺序 | 决定圆角分配 | 首个左圆角、末尾右圆角 |
| 子元素 `style.width` | 控制各段宽度 | `Select` 需显式给宽度 |

## 使用规范
1. 具名导入 `import { Space } from 'antd'`，组合容器写作 `Space.Compact`，它不是独立组件。
2. 子元素不要加 `margin` 或自定义 `borderRadius`，会破坏共边效果。
3. `Select`、`AutoComplete` 放进组合必须显式给 `style={{ width }}`，否则会收缩到最小。
4. 所有子控件保持同一 `size`，混用大小会导致高度不齐、边框错位。
5. 组合里只放同类控件（输入类 + 按钮），混入卡片或标签会破坏视觉逻辑。
6. 表单里使用时直接嵌在 `Form.Item` 内，不要再套一层 `Space`。

## 反例
```tsx
// 错误：Select 没给宽度被压缩成图标宽；子元素又加 margin 破坏共边
<Space.Compact><Select options={ops} /><Input /><Button>搜索</Button></Space.Compact>
```

## 示例
```tsx
import { Button, Input, Select, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

export function SearchBar({ onSearch }: { onSearch: (type: string, kw: string) => void }) {
  return (
    <Space.Compact block>
      <Select
        defaultValue="order"
        style={{ width: 110 }}
        options={[{ label: '订单号', value: 'order' }, { label: '手机号', value: 'phone' }]}
        onChange={() => undefined}
      />
      <Input
        allowClear
        placeholder="输入关键词"
        onPressEnter={(e) => onSearch('order', (e.target as HTMLInputElement).value)}
      />
      <Button type="primary" icon={<SearchOutlined />}>搜索</Button>
    </Space.Compact>
  );
}
```
