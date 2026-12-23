---
skill: antd-mobile
title: InfiniteScroll
category: 反馈
names: [InfiniteScroll]
summary: 列表底部无限加载，loadMore 返回 Promise 且 hasMore 到底必须置 false
---

# `InfiniteScroll`

> 返回目录：[index.md](../index.md)

## 用途
监听滚动到底部时触发加载更多，把分页逻辑从业务代码里抽出来。它解决了「何时该请求下一页、请求中如何防重复、到底后如何提示」三个问题。移动端信息流（商品、动态、消息）的标准加载方式，与 `PullToRefresh` 配对使用构成完整的列表页。

## 何时使用 / 何时不用
- 用：信息流、订单列表、评论列表的增量加载。
- 用：需要「下拉刷新 + 上拉加载」的标准列表页。
- 用：数据量大不适合一次返回的场景。
- 不用：数据量明确且只做页码浏览（报表），改用 `Pagination`。
- 不用：需要虚拟滚动的超长列表（数千行），`InfiniteScroll` 只做增量渲染，仍会累积 DOM。
- 不用：数据可一次返回且总量小（<30 条），直接全量渲染更简单。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `loadMore` | 加载函数，必须返回 Promise | 组件等 Promise resolve 后才会再次触发 |
| `hasMore` | 是否还有更多 | 到底必须置 `false`，否则会无限重复请求 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则加载提示的样式与间距异常。
2. `loadMore` 必须返回 Promise，且内部要防并发：请求中直接 `return`，避免滚动抖动触发多次请求同一页。
3. 到底（`hasMore`）后必须 `setHasMore(false)`，这是最常见的 bug 来源：忘记置 false 会一直请求同一页。
4. 下拉刷新与上拉加载共用同一份列表 state：刷新时要清空列表并重置 `hasMore = true`，否则刷新后无法再加载。
5. 列表项用稳定唯一 key（业务 id），不要用数组下标，追加数据时下标 key 会导致状态错乱（输入框内容串行）。
6. 追加数据要用函数式更新 `setList(prev => [...prev, ...next])`，用闭包里的 `list` 会拿到旧值导致数据丢失。
7. 超长列表（>500 行）要改用虚拟滚动，`InfiniteScroll` 会让 DOM 持续增长，滚动逐渐变卡。

## 反例
```tsx
// 错误：不置 hasMore=false 会无限请求同一页；用闭包 list 追加导致数据丢失
<InfiniteScroll
  loadMore={async () => {
    const res = await api.list({ cursor: list.at(-1)?.id });
    setList([...list, ...res.items]);
  }}
  hasMore
/>
```

## 示例
```tsx
import { ErrorBlock, InfiniteScroll, List, PullToRefresh } from 'antd-mobile';
import { useCallback, useRef, useState } from 'react';

interface Feed { id: string; title: string }

export function FeedList() {
  const [list, setList] = useState<Feed[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const loading = useRef(false);        // 防并发

  const loadMore = useCallback(async () => {
    if (loading.current) return;        // 请求中直接返回
    loading.current = true;
    try {
      const res = await api.feed({ cursor: list.at(-1)?.id });
      setList((prev) => [...prev, ...res.items]);  // 函数式更新
      if (!res.hasMore) setHasMore(false);         // 到底必须置 false
    } finally {
      loading.current = false;
    }
  }, [list]);

  return (
    <PullToRefresh
      onRefresh={async () => {
        setList([]);
        setHasMore(true);   // 刷新后重置到底标记
        await loadMore();
      }}
    >
      {list.length === 0 && !hasMore ? (
        <ErrorBlock status="empty" description="还没有内容" />
      ) : (
        <List>
          {list.map((item) => <List.Item key={item.id}>{item.title}</List.Item>)}
        </List>
      )}
      <InfiniteScroll loadMore={loadMore} hasMore={hasMore} />
    </PullToRefresh>
  );
}
```
