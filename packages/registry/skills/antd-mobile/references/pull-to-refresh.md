---
skill: antd-mobile
title: PullToRefresh
category: 反馈
names: [PullToRefresh]
summary: 顶部下拉刷新容器，onRefresh 必须返回 Promise 才能正确收起
---

# `PullToRefresh`

> 返回目录：[index.md](../index.md)

## 用途
包裹列表或页面内容，用户下拉超过阈值时触发刷新，并在刷新完成后收起。它是移动端信息流的标配交互，替代「刷新按钮」。组件通过 `onRefresh` 返回的 Promise 判断何时结束 loading，因此必须返回 Promise 才能有正确的交互反馈。

## 何时使用 / 何时不用
- 用：信息流、订单、消息等需要手动刷新的列表页。
- 用：列表页与 `InfiniteScroll` 组合，构成完整的刷新 + 加载更多。
- 用：需要保留滚动位置的页面刷新（组件会自动处理）。
- 不用：内容不需要主动刷新（表单页、设置页），下拉手势会干扰滚动。
- 不用：页面上有横向滚动或日历等自带滚动的组件，手势会冲突。
- 不用：需要定时自动刷新，改用轮询或 WebSocket，不要做成「下拉才更新」。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `onRefresh` | 刷新函数，必须返回 Promise | 不返回 Promise 会立刻回弹，看不到刷新过程 |
| `children` | 被包裹的滚动内容 | 必须包含可滚动区域，否则下拉手势不生效 |
| `renderText` | 自定义刷新文案 | 可用于展示「上次更新时间」 |
| `disabled` | 禁用下拉 | 无数据权限或加载中可临时禁用 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则下拉动画与指示器样式不生效，手势触发后没有任何反馈。
2. `onRefresh` 必须 `return` 一个 Promise（`async` 函数即可），且内部 `try/finally` 保证请求失败也能结束。
3. 外层不要再套一层可滚动容器（`overflow: auto` 的 div），否则下拉手势被外层截获，永远触发不了刷新。
4. 刷新时要重置分页状态（清空列表、`hasMore = true`），否则刷新后无法继续加载更多。
5. 页面上有横向滚动组件（`Swiper`、横向标签）或不支持下拉的弹层内容时，注意手势方向判定，必要时把下拉区限制在列表本身。
6. iOS 上要允许橡皮筋效果，`overflow: hidden` 的父级会破坏下拉手势。
7. 刷新请求要能取消或防重复：用户可能连续下拉多次，用请求序号或 `AbortController` 丢弃旧响应。
8. 内容不足一屏时下拉依然要能触发，因此包裹容器的 `min-height` 要给足（约 `calc(100vh - 头部高度)`）。

## 反例
```tsx
// 错误：onRefresh 没有返回 Promise，指示器立刻回弹；外层再套滚动容器
<div style={{ overflow: 'auto', height: '100vh' }}>
  <PullToRefresh onRefresh={() => { load(); }}>
    <List />
  </PullToRefresh>
</div>
```

## 示例
```tsx
import { ErrorBlock, List, PullToRefresh, Skeleton } from 'antd-mobile';
import { useCallback, useEffect, useState } from 'react';

export function NoticeList() {
  const [list, setList] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);

  // 必须返回 Promise，组件据此结束 loading
  const refresh = useCallback(async () => {
    setFailed(false);
    try {
      setList(await api.notices());
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return (
    // 不要在外层再包可滚动容器，手势要能传到组件
    <PullToRefresh onRefresh={refresh}>
      <div style={{ minHeight: 'calc(100vh - 45px)' }}>
        {list === null ? (
          <div style={{ padding: 16 }}><Skeleton.Paragraph rows={6} animated /></div>
        ) : failed ? (
          <ErrorBlock status="disconnected" description="刷新失败，请下拉重试" />
        ) : list.length === 0 ? (
          <ErrorBlock status="empty" description="暂无通知" />
        ) : (
          <List>
            {list.map((id) => <List.Item key={id}>{id}</List.Item>)}
          </List>
        )}
      </div>
    </PullToRefresh>
  );
}
```
