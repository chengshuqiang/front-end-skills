---
skill: antd-mobile
title: Divider
category: 通用
names: [Divider]
summary: 内容分组分隔线，带文案时用 contentPosition 控制文案位置
---

# `Divider`

> 返回目录：[index.md](../index.md)

## 用途
在移动端长页面里做语义分组：把「已读 / 未读」「本月 / 更早」这类内容块用一条细线隔开，或在线中带一句分组文案（如「没有更多了」）。它只负责语义分隔，不承担间距职责。竖线形态可用于行内元素之间的轻量分隔。

## 何时使用 / 何时不用
- 用：列表分组之间的语义切换（不同日期段、不同类型消息）。
- 用：长页面里需要一句居中的说明文案做视觉停顿，例如「以下为历史记录」。
- 用：行内文字与文字之间的竖线分隔（`direction="vertical"`）。
- 不用：仅为了增加上下空白，间距改用 `Space`、容器 `padding` 或 `margin`。
- 不用：列表项之间每一行都画线，`List` 自带行分隔，额外 `Divider` 会让视觉过密。
- 不用：把它当布局元素摆放在 `flex` 中间当装饰条，改用容器边框。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `contentPosition` | `left` / `center` / `right` | 默认 `center`；带文案时按信息重心选择 |
| `direction` | `horizontal` / `vertical` | 默认 `horizontal`；`vertical` 需要父容器有确定高度 |
| `children` | 分隔线中间文案 | 不传则为纯线条；文案过长在窄屏会挤压线宽 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则分隔线的宽度与颜色变量不生效，可能出现看不见或过粗的线。
2. 分隔线颜色跟随 `--adm-color-border`，需要弱化时改该变量，不要给 `Divider` 写内联 `borderColor`。
3. 竖线 `direction="vertical"` 的父级必须是 `flex` 行容器并设定高度，否则线条高度塌陷不可见。
4. 纯间距需求一律不用 `Divider`，用 `Space` 或 CSS `gap`，否则语义噪音会让读屏软件多读一次分隔符。
5. 带文案时文案要短（不超过 10 个汉字），窄屏（320px）下长文案会把两侧线条挤没。
6. 不要在 `List` 内部频繁使用，同一列表内最多出现一次分组线。
7. 触控场景下 `Divider` 不可点击，不要绑 `onClick` 做交互。

## 反例
```tsx
// 错误：用 Divider 当间距；竖线父级没有高度导致线条不可见
<div>
  <Divider />
  <Divider />
  <span>左</span>
  <Divider direction="vertical" />
  <span>右</span>
</div>
```

## 示例
```tsx
import { Divider, List, Space } from 'antd-mobile';

interface Message { id: string; title: string }

export function MessageList({ unread, read }: { unread: Message[]; read: Message[] }) {
  return (
    <div>
      <List header="未读消息">
        {unread.map((m) => (
          <List.Item key={m.id}>{m.title}</List.Item>
        ))}
      </List>

      {/* 语义分隔：文案说明后续内容性质 */}
      <Divider contentPosition="center">以下为历史消息</Divider>

      <List>
        {read.map((m) => (
          <List.Item key={m.id}>{m.title}</List.Item>
        ))}
      </List>

      {/* 行内竖线：父级为 flex 且有高度 */}
      <Space align="center" style={{ height: 20, padding: '0 16px' }}>
        <span>帮助</span>
        <Divider direction="vertical" />
        <span>反馈</span>
      </Space>
    </div>
  );
}
```
