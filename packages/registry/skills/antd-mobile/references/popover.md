---
skill: antd-mobile
title: Popover
category: 反馈
names: [Popover]
summary: 气泡浮层展示说明与快捷操作，移动端必须用点击触发
---

# `Popover`

> 返回目录：[index.md](../index.md)

## 用途
在被点击的元素旁弹出一个小气泡，里面放一段说明文字或几个快捷操作。移动端常用于「这个字段是什么意思」的解释气泡，以及行内「更多」的迷你菜单。它比 `ActionSheet` 更轻，也更靠近触发元素，适合不打断页面上下文的场景。

## 何时使用 / 何时不用
- 用：字段旁的问号图标，点击显示规则说明。
- 用：某个按钮的轻量迷你菜单（2~4 项）。
- 用：需要就近展示且不想弹出整屏面板的场景。
- 不用：操作项较多（>4）或用完整宽度，改用 `ActionSheet`。
- 不用：需要用户确认，改用 `Dialog`。
- 不用：长文案说明（超过 3 行），改用 `Collapse` 或独立说明页。
- 不用：依赖 `hover` 触发，移动端没有 hover 状态。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `content` | 气泡内容 | 文案要短，2 行以内最佳 |
| `trigger` | 触发方式 | 移动端必须用 `click`，不要依赖 `hover` |
| `placement` | 气泡位置，如 `top` / `bottom` / `left` / `right` 及其对齐变体 | 贴近屏幕边缘时要调整，避免溢出屏幕 |
| `visible` | 受控显示 | 需要在打开时埋点或联动时使用 |
| `onVisibleChange` | 显隐变化回调 | 受控用法必须配 `onClick` 关闭 |
| `mode` | 气泡风格（深色 / 浅色） | 以安装版本为准，深色用于提示、浅色用于菜单 |
| `children` | 触发元素 | 点击区域不能太小，否则难触发 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则气泡的定位、箭头与阴影样式失效，可能贴在页面左上角。
2. 移动端必须用 `trigger="click"`，`hover` 在触屏上表现为「点一下后一直开着」，用户不知道如何关闭。
3. 气泡靠近屏幕边缘时要调整 `placement`，否则会被裁切或被遮挡在屏幕外，尤其注意右对齐与底部元素。
4. 气泡内不要放表单控件（输入框、选择器），点击会失焦关闭气泡，体验极差。
5. 气泡内容里的按钮点击后要主动关闭气泡，否则气泡会留在页面上干扰后续操作。
6. 气泡是临时浮层，不要承载必须阅读的信息；关键提示用 `NoticeBar` 或 `Dialog`。
7. 同屏只开一个气泡，多个气泡同时打开会互相重叠，需要业务侧统一状态管理。

## 反例
```tsx
// 错误：依赖 hover 触发（移动端无效）；气泡内放输入框，一点就失焦关闭
<Popover content={<Input placeholder="搜索" />} trigger="hover">
  <span>更多</span>
</Popover>
```

## 示例
```tsx
import { Popover } from 'antd-mobile';
import { QuestionCircleOutline } from 'antd-mobile-icons';
import { useState } from 'react';

export function PointsRuleTip() {
  const [open, setOpen] = useState(false);

  return (
    <Popover
      visible={open}
      onVisibleChange={setOpen}
      trigger="click"          // 移动端必须用点击
      placement="top"          // 避开屏幕边缘
      mode="dark"
      content={
        <div style={{ maxWidth: 200, fontSize: 12, lineHeight: 1.6 }}>
          积分有效期为 12 个月，过期自动清零，不可兑换现金
        </div>
      }
    >
      <QuestionCircleOutline
        aria-label="积分规则"
        style={{ fontSize: 16, color: 'var(--adm-color-weak)' }}
      />
    </Popover>
  );
}
```
