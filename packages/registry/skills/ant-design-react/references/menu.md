---
skill: ant-design-react
title: Menu
category: 导航
names: [Menu]
summary: 侧边或顶部主导航菜单，支持多级折叠、选中态与路由联动
---

# `Menu`

> 返回目录：[index.md](../index.md)

## 用途
承载应用的主导航结构，例如左侧边栏的功能入口、顶部横向导航。视觉上是带图标与文字的条目列表，可展开多级子菜单并高亮当前页面。

## 何时使用 / 何时不用
- 用：应用级路由导航（侧边栏、顶栏）。
- 用：需要多级折叠的菜单树。
- 用：需要折叠成图标模式（`inlineCollapsed`）。
- 不用：行内「更多」操作菜单 → 用 `Dropdown`。
- 不用：同页内容分区切换 → 用 `Tabs`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | `{ key, label, icon, children }[]` | v5 推荐写法，替代 `Menu.Item` |
| `selectedKeys` | 选中项 key 数组 | 与路由同步，受控后必须写回 |
| `openKeys` + `onOpenChange` | 展开的子菜单 | 受控后需自己维护展开集合 |
| `onClick({ key })` | 点击菜单项 | key 用路由路径，直接 `navigate(key)` |
| `mode` | `vertical` / `inline` / `horizontal` | 侧边栏用 `inline` 才支持多级 |
| `inlineCollapsed` | 折叠为纯图标 | 只能放在 `Sider` 内使用 |

## 使用规范
1. 具名导入 `import { Menu } from 'antd'`，权限过滤在生成 `items` 时做，不要渲染后隐藏。
2. `selectedKeys` 由路由驱动（`location.pathname`），不要靠 `onClick` 里的本地 state，否则刷新丢高亮。
3. `openKeys` 受控后必须在 `onOpenChange` 里写回，折叠再展开时还要恢复当前路由所在父级。
4. `items` 的 `key` 用路由路径或稳定 id，不要用下标，排序变化会让高亮与跳转错位。
5. `inlineCollapsed` 只在 `Layout.Sider` 内生效，脱离 Sider 会布局错乱。
6. 菜单不是操作列表：删除、导出这类动作放 `Dropdown` 或按钮，避免与导航语义混淆。

## 反例
```tsx
// 错误：selectedKeys 用本地 state 且不从路由初始化，刷新后高亮回到第一项
<Menu mode="inline" items={items} selectedKeys={[active]} onClick={(e) => setActive(e.key)} />
```

## 示例
```tsx
import { Menu, type MenuProps } from 'antd';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const items: MenuProps['items'] = [
  { key: '/dashboard', label: '数据看板' }, { key: '/orders', label: '订单管理' },
  { key: '/settings', label: '系统设置', children: [{ key: '/settings/role', label: '角色权限' }] },
];

export function SideMenu() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [openKeys, setOpenKeys] = useState<string[]>(['/settings']);

  return (
    <Menu mode="inline" items={items} selectedKeys={[pathname]} openKeys={openKeys}
      onOpenChange={setOpenKeys} onClick={({ key }) => navigate(key)} />
  );
}
```
