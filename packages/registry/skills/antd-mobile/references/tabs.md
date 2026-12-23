---
skill: antd-mobile
title: Tabs
category: 导航
names: [Tabs]
summary: 页内内容分栏切换，activeKey 受控且切换不重建整个页面
---

# `Tabs`

> 返回目录：[index.md](../index.md)

## 用途
在同一页面内切换多块内容（全部 / 待付款 / 已发货），是移动端最常用的二级分类控件。它只负责切换，不负责路由跳转。标签多时可横向滚动。内容按需渲染，避免一次性挂载全部重组件。与之并列的视觉变体有 `CapsuleTabs`（胶囊样式）与 `JumboTabs`（大标题样式）。

## 何时使用 / 何时不用
- 用：订单列表按状态分栏、消息按类型分栏。
- 用：单页内多块并列信息的分组浏览。
- 用：标签数量 2~8 个且会长出屏幕需要横向滚动。
- 不用：App 级底部主导航，改用 `TabBar`。
- 不用：左右分栏的分类导航（左侧类目 + 右侧内容），改用 `SideBar`。
- 不用：分栏即路由（每个 Tab 是独立 URL 且需支持直达），改造成路由 + `Tabs` 同步 `activeKey`，或在 `Tabs` 外层做路由联动。
- 不用：页内已有 `TabBar` 又叠一层 `Tabs` 做导航，两套导航语义会让用户困惑。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `activeKey` / `defaultActiveKey` | 当前 / 初始标签 | 受控配 `onChange`，二者不要同时传 |
| `onChange` | 切换回调 | 参数为 key，切换时可触发该 Tab 的首次加载 |
| `Tabs.Tab` `key` | 标签唯一标识 | 用业务状态值，不要用下标 |
| `Tabs.Tab` `title` | 标签文案 | 2~4 个汉字，过长会挤占其他标签 |
| `Tabs.Tab` `destroyOnClose` | 切换时销毁内容 | 内容含大列表或图表时开启，控制内存 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则标签的下划线指示器与滚动手势全部失效。
2. 受控必须成对使用 `activeKey` + `onChange`，只给 `activeKey` 会导致点击标签无反应。
3. 标签内容默认懒渲染（首次切换才挂载），依赖这一点把重组件（图表、地图）放在各自 Tab 内，不要提到外层。
4. 每个 Tab 的数据请求放在该 Tab 首次激活时触发，避免进页面就并发请求 4 个接口。
5. `Tabs` 本身可横向滚动，外层不要再套横向滚动容器，否则手势冲突导致标签划不动。
6. 标签数量多时给次要标签更短的文案，保证首屏能看到至少 3 个标签，暗示还有更多。
7. 切换 Tab 要保住滚动位置：列表页切走再切回时，避免整页回到顶部，需自行缓存各 Tab 的滚动位置。
8. 与路由联动时用 `replace` 更新 query，避免每次切 Tab 都往历史栈压一条记录导致返回要按很多次。

## 反例
```tsx
// 错误：只给 activeKey 不给 onChange，标签点不动；所有 Tab 数据在页面挂载时并发请求
<Tabs activeKey="all">
  {statuses.map((s) => <Tabs.Tab key={s.key} title={s.title}><List data={allData[s.key]} /></Tabs.Tab>)}
</Tabs>
```

## 示例
```tsx
import { List, Tabs } from 'antd-mobile';
import { useCallback, useState } from 'react';

const TABS = [
  { key: 'all', title: '全部' },
  { key: 'pending', title: '待付款' },
  { key: 'shipped', title: '已发货' },
];

export function OrderTabs() {
  const [active, setActive] = useState('all');
  // 每个 Tab 的数据独立缓存，首次切换时才加载
  const [cache, setCache] = useState<Record<string, string[]>>({});

  const load = useCallback(async (key: string) => {
    if (cache[key]) return;
    const list = await api.orders({ status: key });
    setCache((prev) => ({ ...prev, [key]: list }));
  }, [cache]);

  return (
    <Tabs
      activeKey={active}          // 受控
      onChange={(key) => {        // 成对出现
        setActive(key);
        void load(key);           // 首次激活才请求
      }}
    >
      {TABS.map((t) => (
        <Tabs.Tab key={t.key} title={t.title} destroyOnClose>
          <List>
            {(cache[t.key] ?? []).map((id) => <List.Item key={id}>{id}</List.Item>)}
          </List>
        </Tabs.Tab>
      ))}
    </Tabs>
  );
}
```
