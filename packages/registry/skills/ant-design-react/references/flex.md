---
skill: ant-design-react
title: Flex
category: 通用与布局
names: [Flex]
summary: 一维弹性布局组件，用属性代替手写 flex 样式完成对齐与分布
---

# `Flex`

> 返回目录：[index.md](../index.md)

## 用途
用属性化的方式做一维布局，例如左文右按钮、垂直居中的卡片内容。视觉上就是一个 flex 容器，间距用 `gap` 表达，避免给每个子元素写 margin。

## 何时使用 / 何时不用
- 用：需要两端对齐（标题左、操作右）。
- 用：需要垂直居中或底部对齐。
- 用：需要统一 `gap` 的一维排列。
- 不用：需要按比例分列 → 用 `Row` / `Col`。
- 不用：只是简单等距按钮 → 用 `Space` 更语义化。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `vertical` | 纵向排列 | 等价于 `flex-direction: column` |
| `justify` | `flex-start` / `center` / `space-between` 等 | 两端对齐用 `space-between` |
| `align` | `flex-start` / `center` / `baseline` 等 | 文字与图标混排用 `center` 或 `baseline` |
| `gap` | `small` / `middle` / `large` / 数字 | 优先用 token 档位，保证全站一致 |
| `wrap` | 是否换行 | 工具栏建议开启，避免溢出 |
| `flex` | 容器自身的 flex 值 | 子项撑满用 `flex="1"` 写在子元素上 |

## 使用规范
1. 具名导入 `import { Flex } from 'antd'`，不要同时再写 `style={{ display: 'flex' }}`。
2. 用 `gap` 而不是给子元素加 margin，两者混用会导致间距翻倍。
3. 子项需要撑满剩余空间时给子元素 `flex="1"`，同时在父级 `Flex` 上别设 `justify="center"`。
4. 文本子项在 flex 里默认不收缩，需要省略时必须加 `minWidth: 0`。
5. 层级不要超过两层，深层嵌套改用组件的 `styles` 或一次性手写布局。
6. 需要断点响应式换列时改用 `Row`/`Col`，`Flex` 不参与栅格断点。

## 反例
```tsx
// 错误：Flex 里又给子元素加 margin，间距翻倍；文本没设 minWidth 导致省略失效
<Flex gap={8}><Button style={{ marginRight: 8 }}>保存</Button><Text ellipsis>{long}</Text></Flex>
```

## 示例
```tsx
import { Flex, Input, Typography } from 'antd';

export function SectionHeader({ title, keyword, onSearch }: {
  title: string;
  keyword: string;
  onSearch: (v: string) => void;
}) {
  return (
    <Flex justify="space-between" align="center" gap="middle" wrap>
      <Flex gap={8} align="center" style={{ minWidth: 0 }}>
        <Typography.Title level={5} style={{ margin: 0 }}>{title}</Typography.Title>
        <Typography.Text type="secondary">共 32 条</Typography.Text>
      </Flex>
      <Input.Search allowClear defaultValue={keyword} style={{ width: 220 }} onSearch={onSearch} />
    </Flex>
  );
}
```
