---
name: antd-mobile
title: Ant Design Mobile
package: antd-mobile
description: 使用 Ant Design Mobile（React 移动端）开发 H5：按需引入、ConfigProvider 与 CSS 变量主题、移动端适配与安全区、Popup/Dialog/Toast 使用、列表滚动与手势交互性能。当项目依赖 antd-mobile 或需要 React 移动端组件库时使用。
tags: [react, mobile, h5, ui]
docs: https://mobile.ant.design/zh
---

# Ant Design Mobile 开发规范

## 引入与前提

- `antd-mobile@5.x`（React 18+），样式为 CSS 变量 + CSS Modules 产物，**必须**引入一次全局样式：

```ts
import 'antd-mobile/es/global';   // 重置与基础样式，缺失会导致组件样式错乱
```

- 按需引入直接具名 import（v5 支持 tree shaking），不需要 `babel-plugin-import`。
- 与桌面端 `antd` **不要混用同一页面**：两者的设计规范、单位、交互假设不同。

## 主题与适配

```tsx
import { ConfigProvider } from 'antd-mobile';
import zhCN from 'antd-mobile/es/locales/zh-CN';

<ConfigProvider locale={zhCN} theme={{ '--adm-color-primary': '#1677ff' }}>
  <App />
</ConfigProvider>
```

- 适配：`viewport` 用 `width=device-width, initial-scale=1, viewport-fit=cover`，间距用 `rem`/`vw`（如 `postcss-px-to-viewport`，设计稿宽 375）。
- 安全区：底部固定操作栏必须 `padding-bottom: env(safe-area-inset-bottom)`。
- 点击反馈：移动端用 `onTouchStart` 或 `:active` 类，避免 300ms 延迟与 hover 残留。

## 核心约定

1. **页面滚动与列表**：长列表用 `List` + `InfiniteScroll`（或 `react-virtuoso`），不要一次渲染上千节点。
2. **弹层**：`Popup`（可关闭的浮层）、`Dialog`（确认型）、`Toast`（轻提示）职责不要互换；命令式 API 需在组件内 `Toast.show()` 后自行控制时长。
3. **表单**：`Form` + `Form.Item` 的 `rules` 校验，`Form` 的 `onFinish` 只在校验通过时触发；移动端输入弹键盘要处理 `visualViewport` 高度变化。
4. **手势**：下拉刷新、滑动删除优先用组件自带能力，不要自己监听 `touchmove` 手写惯性滚动。
5. **图片**：`Image` 组件带 `lazy` 与 `fit`，列表图必须懒加载。

## 典型示例

```tsx
import { Button, Dialog, Form, InfiniteScroll, Input, List, NavBar, Popup, Toast } from 'antd-mobile';
import { useState } from 'react';

export function OrderList() {
  const [items, setItems] = useState<Order[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);

  async function loadMore() {
    const next = await api.orders({ cursor: items.at(-1)?.id });
    setItems((prev) => [...prev, ...next.items]);
    setHasMore(next.hasMore);
  }

  return (
    <>
      <NavBar onBack={() => history.back()} right={<span onClick={() => setFilterOpen(true)}>筛选</span>}>
        订单
      </NavBar>
      <List>
        {items.map((item) => (
          <List.Item
            key={item.id}
            description={item.time}
            onClick={() => Dialog.confirm({ content: `确认删除 ${item.id}？`, onConfirm: () => remove(item.id) })}
          >
            {item.title}
          </List.Item>
        ))}
      </List>
      <InfiniteScroll loadMore={loadMore} hasMore={hasMore} />
      <Popup visible={filterOpen} onMaskClick={() => setFilterOpen(false)} bodyStyle={{ height: '60vh' }}>
        <FilterPanel onSubmit={() => { setFilterOpen(false); Toast.show('已应用'); }} />
      </Popup>
    </>
  );
}
```

## 易错点

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 组件无样式/变形 | 未引入 `antd-mobile/es/global` | 在入口引入一次 |
| 弹层被遮挡 | z-index 与业务 fixed 元素冲突 | 用组件 API 调整层级，别手改 z-index |
| 底部按钮被系统栏遮挡 | 忽略安全区 | `env(safe-area-inset-bottom)` |
| 输入框被键盘挡住 | 未处理视口高度 | 监听 `visualViewport` 或滚动到可视区 |
| 列表滚动卡顿 | 全量渲染 + 图片未懒加载 | 虚拟列表 + `Image lazy` |

## 自检清单

- [ ] 已引入全局样式与 ConfigProvider
- [ ] 单位使用 rem/vw，含安全区适配
- [ ] 长列表虚拟滚动 + 图片懒加载
- [ ] 弹层关闭态可点击遮罩关闭且无层级冲突
- [ ] 未与桌面 antd 混用
