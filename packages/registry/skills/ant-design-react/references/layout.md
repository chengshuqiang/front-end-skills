---
skill: ant-design-react
title: Layout
category: 通用与布局
names: [Layout, Layout.Sider, Layout.Header, Layout.Content, Layout.Footer]
summary: 中后台整页骨架布局，提供侧边栏、头部、内容区与页脚的结构容器
---

# `Layout` / `Sider` / `Header` / `Content` / `Footer`

> 返回目录：[index.md](../index.md)

## 用途
搭建中后台的整页骨架：左侧导航、顶部栏、内容区、页脚。视觉上是上下分区、左右分栏的框架，`Sider` 可折叠成纯图标宽度。

## 何时使用 / 何时不用
- 用：需要标准的「侧边导航 + 顶栏 + 内容区」后台骨架。
- 用：需要可折叠的侧边栏（`collapsible`）。
- 用：需要在窄屏自动收起侧栏（`breakpoint`）。
- 不用：单页营销页或登录页 → 直接写容器样式。
- 不用：需要可拖拽调宽的面板 → 用 `Splitter`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `Sider` 的 `collapsible` + `collapsed` | 折叠开关与受控状态 | 受控后需配 `onCollapse` 写回 |
| `Sider` 的 `breakpoint` | `sm` 等断点，窄屏自动收起 | 常配 `collapsedWidth={0}` 做移动端抽屉 |
| `Sider` 的 `width` / `collapsedWidth` | 展开与折叠宽度 | 折叠宽度为 0 时需提供展开按钮 |
| `Content` | 主内容区 | 需要 `minHeight` 撑开，避免页脚上浮 |
| `Header` / `Footer` | 顶栏与页脚 | 高度用 token 或固定 px，不要靠内容撑 |
| `theme` | `light` / `dark` | 与 `ConfigProvider` 的主题是两套概念 |

## 使用规范
1. 具名导入 `import { Layout } from 'antd'`，子部件用 `Layout.Sider` 等属性访问。
2. 滚动容器放在 `Content` 上（`overflow: auto`），不要让整个页面滚动，否则侧栏会跟着滚走。
3. `Content` 给 `minHeight`（如 `calc(100vh - 64px)`），内容不足时页脚不会浮到中间。
4. `collapsed` 受控时必须在 `onCollapse` 里写回，否则折叠按钮点了会弹回。
5. `breakpoint` + `collapsedWidth={0}` 的移动端方案要额外交互入口（Header 里的菜单按钮）。
6. `Header` 与 `Sider` 的高度要统一的 token 值，混用固定 px 与 token 会在主题切换时错位。

## 反例
```tsx
// 错误：整个页面滚动导致侧栏滚走；collapsed 受控但没写回，折叠按钮失效
<Layout><Layout.Sider collapsed /><Layout.Content>{children}</Layout.Content></Layout>
```

## 示例
```tsx
import { Layout, Menu } from 'antd';
import { useState } from 'react';

const { Header, Sider, Content } = Layout;

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} breakpoint="lg" width={220} onCollapse={setCollapsed}>
        <Menu theme="dark" mode="inline" items={[{ key: 'dash', label: '看板' }]} />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', paddingInline: 24 }}>控制台</Header>
        <Content style={{ padding: 24, overflow: 'auto' }}>{children}</Content>
      </Layout>
    </Layout>
  );
}
```
