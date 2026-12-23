---
skill: antd-mobile
title: TabBar
category: 导航
names: [TabBar]
summary: App 级底部主导航，3~5 个一级入口，固定在页面最外层
---

# `TabBar`

> 返回目录：[index.md](../index.md)

## 用途
移动端 App 的底部一级导航，承载 3~5 个顶级模块（首页、分类、消息、我的）。它是页面骨架的最外层结构，切换时整页内容替换。`TabBar` 自带安全区与固定底部能力，图标与文案由 `TabBar.Item` 提供，未读数通过 `Badge` 叠加。

## 何时使用 / 何时不用
- 用：App 的一级模块切换，模块数固定 3~5 个。
- 用：需要常驻底部的主导航，切换时保留各模块状态。
- 不用：页内内容分栏，改用 `Tabs`。
- 不用：入口超过 5 个，改用首页 `Grid` 或「更多」抽屉页。
- 不用：二级页面的底部操作栏（「加入购物车 / 立即购买」），改用固定 `div` + `SafeArea`。
- 不用：桌面端 `antd` 的 `Menu` 思维套 `TabBar`，`TabBar` 不支持多级嵌套与折叠。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `activeKey` / `defaultActiveKey` | 当前选中的项 | 与路由联动时用受控写法 |
| `onChange` | 切换回调 | 参数为 key，切换时同步路由 |
| `safeArea` | 是否自动加底部安全区 | 默认开启，固定底部时不要手动再叠加 `SafeArea` |
| `TabBar.Item` `key` | 唯一标识 | 与路由 path 对应，避免两套映射 |
| `TabBar.Item` `icon` | 图标节点 | 传 `antd-mobile-icons` 组件，未读数用 `Badge` 包住 |
| `TabBar.Item` `title` | 文案 | 2~4 个汉字，超长会换行 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则底栏高度、图标间距与安全区样式全部缺失。
2. `TabBar` 必须作为页面最外层元素（在路由容器同级），不要放进可滚动容器里，否则会被内容顶走。
3. 内容区底部要预留 `TabBar` 高度 + 安全区（约 50px + `env(safe-area-inset-bottom)`），否则最后一条内容被遮挡。
4. 固定底部时不要再手动加 `SafeArea`，`safeArea` 已处理，叠加会出现双倍空白。
5. 切换 Tab 用 `replace` 而非 `push`，否则历史栈会堆积，返回键行为异常。
6. 每个 Tab 页要缓存各自的滚动位置与列表数据，切回来时不能整页重置。
7. `TabBar` 与页面内的 `Tabs` 视觉要能区分（底部 vs 顶部下划线），不要两处都用短横线样式。

## 反例
```tsx
// 错误：TabBar 放进滚动容器被内容顶走；同时又手动加 SafeArea 造成双倍留白
<div style={{ height: '100%', overflow: 'auto' }}>
  {children}
  <TabBar>
    <TabBar.Item key="home" title="首页" />
  </TabBar>
  <SafeArea position="bottom" />
</div>
```

## 示例
```tsx
import { Badge, TabBar } from 'antd-mobile';
import { AppOutline, MessageOutline, UnorderedListOutline, UserOutline } from 'antd-mobile-icons';
import { useLocation, useNavigate } from 'react-router-dom';

const TABS = [
  { key: '/home', title: '首页', icon: <AppOutline /> },
  { key: '/order', title: '订单', icon: <UnorderedListOutline /> },
  { key: '/message', title: '消息', icon: <MessageOutline /> },
  { key: '/me', title: '我的', icon: <UserOutline /> },
];

export function AppTabBar({ unread }: { unread: number }) {
  const nav = useNavigate();
  const { pathname } = useLocation();

  return (
    // 最外层固定底部，safeArea 已自动处理手势条
    <TabBar
      activeKey={pathname}
      onChange={(key) => nav(key, { replace: true })}   // 避免历史栈堆积
    >
      {TABS.map((t) => (
        <TabBar.Item
          key={t.key}
          title={t.title}
          icon={
            t.key === '/message' && unread > 0
              ? <Badge content={unread > 99 ? '99+' : unread}>{t.icon}</Badge>
              : t.icon
          }
        />
      ))}
    </TabBar>
  );
}
```
