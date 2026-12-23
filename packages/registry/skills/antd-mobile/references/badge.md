---
skill: antd-mobile
title: Badge
category: 数据展示
names: [Badge]
summary: 未读数与状态红点，content 传数字超 99 需自行截断为 99+
---

# `Badge`

> 返回目录：[index.md](../index.md)

## 用途
在图标、TabBar 项、列表行上叠加未读消息数或状态点（小红点）。它解决「不打断当前操作又能提示有新内容」的问题，常挂在 `TabBar.Item`、`NavBar` 右侧图标、会话头像上。数字徽标与纯点徽标两种形态共用同一个组件。

## 何时使用 / 何时不用
- 用：消息 Tab 的未读条数，超过 99 显示 `99+`。
- 用：纯状态点（有新内容但没有数量）。
- 用：包裹头像展示「有新动态」的角标。
- 不用：纯装饰色块或业务状态标签，改用 `Tag`。
- 不用：需要在页面上做筛选条件标记（「热门」「新品」），用 `Tag` 语义更清楚。
- 不用：把长文本塞进 `content`，徽标宽度会撑开遮挡内容。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `content` | 徽标内容，数字或短文本 | 传数字时超过 99 需业务侧截断成 `99+` |
| `color` | `default` / `primary` / `success` / `warning` / `danger` 或色值 | 未读数统一用 `danger`，与全站语义一致 |
| `bordered` | 是否显示描边 | 包在深色图标上时开启，避免徽标与图标糊在一起 |
| `children` | 被包裹的元素 | 不传时徽标独立渲染，可当纯点使用 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则徽标的定位偏移与最小宽度不生效，会出现数字贴边。
2. `content` 的 `99+` 截断由业务代码处理（`count > 99 ? '99+' : count`），组件不会自动截断。
3. 未读数来自轮询或 WebSocket 时要做节流，避免每次推送都触发整页重渲染。
4. 徽标不可点击，点击行为挂在 `children` 上；给 `Badge` 绑 `onClick` 会因定位偏移导致点击区域错位。
5. 数字为 0 时不要渲染徽标，`content={0}` 仍会显示 0，业务侧需先判断。
6. 包裹 `TabBar.Item` 时把 `Badge` 放进 `icon`，不要在 `TabBar` 外部绝对定位，切换页面时会错位。
7. 徽标内容超过 2 个字符会撑宽，长文案改用 `Tag` 或直接写在行内。

## 反例
```tsx
// 错误：未做 0 与 99 的处理，既显示 0 又显示 128 把徽标撑变形
<Badge content={unreadCount}><BellOutline /></Badge>
```

## 示例
```tsx
import { Badge, TabBar } from 'antd-mobile';
import { AppOutline, MessageOutline, UnorderedListOutline } from 'antd-mobile-icons';

// 统一在业务侧做截断与零值判断
function formatUnread(count: number): string | null {
  if (count <= 0) return null;
  return count > 99 ? '99+' : String(count);
}

export function MainTabBar({ activeKey, unread }: { activeKey: string; unread: number }) {
  const badge = formatUnread(unread);

  return (
    <TabBar activeKey={activeKey} onChange={(key) => navigate(`/${key}`)}>
      <TabBar.Item key="home" icon={<AppOutline />} title="首页" />
      <TabBar.Item
        key="message"
        title="消息"
        icon={
          // 徽标挂在 icon 上，随 Tab 项定位
          <Badge content={badge} color="danger">
            <MessageOutline />
          </Badge>
        }
      />
      <TabBar.Item key="order" icon={<UnorderedListOutline />} title="订单" />
    </TabBar>
  );
}
```
