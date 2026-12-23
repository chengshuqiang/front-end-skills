---
skill: ant-design-react
title: Tabs
category: 导航
names: [Tabs]
summary: 同页多视图切换的标签栏，用于详情页分区与卡片式内容切换
---

# `Tabs`

> 返回目录：[index.md](../index.md)

## 用途
在同一页面内切换多块内容，例如详情页的「基本信息 / 日志 / 配置」。视觉上是顶部标签栏加内容面板，标签可带徽标与关闭按钮。

## 何时使用 / 何时不用
- 用：同一实体的多个信息分区，切换不离开当前页。
- 用：需要可关闭的多标签页（`type="editable-card"`）。
- 用：需要用标签栏右侧放操作区（`tabBarExtraContent`）。
- 不用：切换的是应用主导航 → 用 `Menu`。
- 不用：只是筛选粒度切换 → 用 `Segmented`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | `{ key, label, children, icon }[]` | v5 唯一写法，不再有 `TabPane` |
| `activeKey` + `onChange` | 受控当前标签 | 受控后必须写回，否则点了不切换 |
| `type` | `line` / `card` / `editable-card` | 可关闭用 `editable-card` + `onEdit` |
| `destroyOnHidden` | 切换即销毁面板 | 旧名 `destroyInactiveTabPane` |
| `tabBarExtraContent` | 标签栏右侧内容 | 只放一个操作，避免拥挤 |
| `items[].forceRender` | 首次渲染即挂载面板 | 面板内有图表需要尺寸时用 |

## 使用规范
1. 具名导入 `import { Tabs } from 'antd'`，v5 只能用 `items`，`TabPane` 子组件已移除。
2. 受控 `activeKey` 要能从路由或 URL 参数初始化，刷新后才停留在原分区。
3. 默认保留面板 DOM（懒挂载），需要每次进入重置表单/图表时开 `destroyOnHidden`。
4. 面板里的图表首次渲染常拿不到尺寸，给它 `forceRender` 或在 `visible` 变化后 `chart.resize()`。
5. `editable-card` 关闭标签要在 `onEdit(key, 'remove')` 里同步清理内容与路由，别只删标签。
6. 标签超过 7 个会横向滚动，尽量收敛分区数量，或在标签栏右侧加下拉导航。

## 反例
```tsx
// 错误：用已移除的 TabPane 写法；activeKey 受控但不写回，点击标签无反应
<Tabs activeKey="a"><Tabs.TabPane key="a" tab="A">内容</Tabs.TabPane></Tabs>
```

## 示例
```tsx
import { Tabs } from 'antd';
import { useState } from 'react';

export function OrderTabs({ detail, logs }: { detail: React.ReactNode; logs: React.ReactNode }) {
  const [active, setActive] = useState('detail');
  return (
    <Tabs
      activeKey={active}
      onChange={setActive}
      destroyOnHidden
      tabBarExtraContent={<a>导出</a>}
      items={[
        { key: 'detail', label: '订单详情', children: detail },
        { key: 'logs', label: '操作日志', children: logs },
        { key: 'audit', label: '审核记录', children: null, disabled: true },
      ]}
    />
  );
}
```
