---
skill: antd-mobile
title: CapsuleTabs
category: 导航
names: [CapsuleTabs]
summary: 胶囊样式的短标签分栏，适合订单状态等二三级筛选
---

# `CapsuleTabs`

> 返回目录：[index.md](../index.md)

## 用途
用胶囊（圆角药丸）样式呈现的分栏控件，视觉比 `Tabs` 更轻，适合放在页面顶部做二三级筛选，例如订单状态、消息类型、筛选维度。它的切换语义与 `Tabs` 一致（受控 `activeKey`），只是外观不同。胶囊样式在短标签、数量少时辨识度更高。

## 何时使用 / 何时不用
- 用：列表页顶部的状态筛选（全部 / 待付款 / 已完成），标签文案 2~4 字。
- 用：页面已有 `NavBar` 但需要一个轻量的二级筛选条。
- 用：标签数量 2~6 个，一屏能完整展示。
- 不用：标签超过 8 个，胶囊横向挤压变形，改用可滚动的 `Tabs`。
- 不用：内容型页面需要大标题分栏，改用 `JumboTabs`。
- 不用：底部一级导航，改用 `TabBar`。
- 不用：同一页面同时混用 `Tabs` 与 `CapsuleTabs` 两套分栏视觉。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `activeKey` / `defaultActiveKey` | 当前 / 初始选中项 | 受控配 `onChange`，不要只给其中一个 |
| `onChange` | 切换回调 | 参数为 Tab key，可在此触发首屏加载 |
| `CapsuleTabs.Tab` `key` | 唯一标识 | 用业务状态值，不要用数组下标 |
| `CapsuleTabs.Tab` `title` | 标签文案 | 保持等长（都是 2 字或 3 字），视觉更整齐 |
| `CapsuleTabs.Tab` `disabled` | 禁用 | 慎用，禁用后用户不知道原因 |
| `CapsuleTabs.Tab` `destroyOnClose` | 切换时销毁内容 | 内容较重时开启以释放内存 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则胶囊背景、选中态颜色与圆角全部不生效。
2. 胶囊标签等长文案（统一 2 字或 3 字），长短混排会导致每颗胶囊宽度差异过大。
3. 标签数量控制在 6 个以内，超过后横向挤压且需要滚动，滚动中的胶囊样式很难看清边界。
4. 受控用法必须 `activeKey` + `onChange` 成对出现，否则点击无响应。
5. 切换时要保留列表滚动位置并可缓存各筛选结果，否则用户切回来要重新翻。
6. 筛选条吸顶时给下方内容留出高度，避免第一条被遮住；吸顶元素别用 `position: sticky` 叠在 `Popup` 之上。
7. 与 `PullToRefresh` 组合时，筛选条放在下拉区域之外，否则下拉时会跟着移动。

## 反例
```tsx
// 错误：10 个标签塞进胶囊，横向挤压变形；只给 activeKey 不给 onChange
<CapsuleTabs activeKey={active}>
  {statuses.map((s) => <CapsuleTabs.Tab key={s.key} title={s.title}>{s.body}</CapsuleTabs.Tab>)}
</CapsuleTabs>
```

## 示例
```tsx
import { CapsuleTabs, ErrorBlock, List } from 'antd-mobile';
import { useState } from 'react';

const STATUS = [
  { key: 'all', title: '全部' },
  { key: 'unpaid', title: '待付' },
  { key: 'paid', title: '已付' },
  { key: 'done', title: '完成' },
];

export function OrderFilter({ data }: { data: Record<string, string[]> }) {
  const [active, setActive] = useState('all');

  return (
    <CapsuleTabs
      activeKey={active}                 // 受控
      onChange={setActive}               // 成对出现，否则点不动
      style={{ background: '#fff', padding: '8px 0' }}
    >
      {STATUS.map((s) => (
        <CapsuleTabs.Tab key={s.key} title={s.title} destroyOnClose>
          {(data[s.key] ?? []).length === 0 ? (
            <ErrorBlock status="empty" description="暂无相关订单" />
          ) : (
            <List>
              {(data[s.key] ?? []).map((id) => <List.Item key={id}>{id}</List.Item>)}
            </List>
          )}
        </CapsuleTabs.Tab>
      ))}
    </CapsuleTabs>
  );
}
```
