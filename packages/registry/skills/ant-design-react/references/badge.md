---
skill: ant-design-react
title: Badge
category: 数据展示
names: [Badge]
summary: 未读数与状态点的角标徽标，可包裹图标做红点提醒或独立展示小圆点
---

# `Badge`

> 返回目录：[index.md](../index.md)

## 用途
在图标或文字上叠加未读数，例如消息未读、待办数量；也可独立展示状态小圆点与状态文案。视觉上是右上角的红色数字气泡、小红点或带文字的圆点。

## 何时使用 / 何时不用
- 用：需要提示未读/待办数量（数字角标）。
- 用：只需提示「有新内容」而不关心数量（`dot`）。
- 用：需要展示实体的运行状态（`status` + `text`）。
- 不用：需要展示分类标签 → 用 `Tag`。
- 不用：需要进度百分比 → 用 `Progress`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `count` | 数字或自定义节点 | 与 `dot` 互斥，数字优先 |
| `dot` | 只显示小红点 | 不能与 `count` 同时生效 |
| `overflowCount` | 数字上限 | 默认 `99`，超出显示 `99+` |
| `showZero` | 为 0 时是否显示 | 默认 `false`，0 会隐藏 |
| `status` | `success` / `processing` / `error` / `warning` / `default` | 需配合 `text` 展示文案 |
| `Badge.Ribbon` | 包裹容器的角标 | 需要 `placement` 指定角位置 |

## 使用规范
1. 具名导入 `import { Badge } from 'antd'`，缎带用 `Badge.Ribbon` 属性访问。
2. `count` 为 0 默认不显示，需要显示「0」时显式加 `showZero`。
3. `dot` 与 `count` 不要同时给，`count` 会覆盖 `dot` 的行为让人困惑。
4. 包住图标时子元素只能是单个节点，多个节点会被最外层包裹导致位置偏移。
5. 数字要设业务上限（如待办超过 999 时展示 `999+`），避免角标撑破桌面图标。
6. `status` 点的颜色是语义色，不要为了好看给 `warning` 配 `success` 的场景。

## 反例
```tsx
// 错误：用 dot 又给 count；0 条待办却被要求显示 0 但没有 showZero
<Badge dot count={unread}><BellOutlined /></Badge>
```

## 示例
```tsx
import { BellOutlined } from '@ant-design/icons';
import { Badge, Space } from 'antd';

export function NoticeEntry({ unread, running }: { unread: number; running: boolean }) {
  return (
    <Space size={24}>
      <Badge count={unread} overflowCount={999} showZero offset={[2, -2]}>
        <BellOutlined style={{ fontSize: 20 }} />
      </Badge>
      <Badge status={running ? 'processing' : 'default'} text={running ? '运行中' : '已停止'} />
    </Space>
  );
}
```
