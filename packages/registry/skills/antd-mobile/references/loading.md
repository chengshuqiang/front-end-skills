---
skill: antd-mobile
title: Loading
category: 反馈
names: [Loading]
summary: 行内加载指示器，用于按钮旁与区块内等待，不用它盖整屏
---

# `Loading`

> 返回目录：[index.md](../index.md)

## 用途
一个旋转的加载指示器，用于「局部等待」：按钮旁的提交中、区块内的数据刷新、上拉加载更多。它只占自身尺寸的空间，不会遮挡页面，因此适合需要保持上下文可见的场景。整屏加载更适合用 `Skeleton` 或首屏骨架。

## 何时使用 / 何时不用
- 用：区块内容重新加载（切换筛选后的列表区）。
- 用：按钮或行内的异步操作等待（配 `Button loading`）。
- 用：`InfiniteScroll` 加载更多时的行内提示。
- 用：页面局部模块数据未返回时的占位。
- 不用：整页首次加载，改用 `Skeleton`，骨架能减少布局跳动。
- 不用：需要盖住整屏阻止交互，改用 `Mask` + `Loading` 或 `Dialog`，但要注意别遮住返回按钮。
- 不用：轻量操作结果，改用 `Toast`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `color` | 指示器颜色 | 默认继承主题主色，深色背景上要改成白色 |
| `size` | 尺寸（以安装版本支持为准） | 行内用较小尺寸，避免撑高行高 |
| 容器样式 | 居中与间距 | 用 `style` 或外层容器控制，不要改内部类名 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则旋转动画与颜色变量不生效，会显示成静止的灰色圆环。
2. 不要在按钮里再嵌一个 `Loading`，`Button` 自带 `loading` 属性，嵌进去会出现两个指示器。
3. 加载指示必须能被结束：请求失败时也要复位 loading 状态（`finally`），否则指示器永远转下去。
4. 深色背景（如黑色按钮、深色卡片）上用白色 `color`，默认主色在深底上对比度不足。
5. 多个并发请求时用一个汇总状态（`loading = a || b`），不要每个请求各放一个指示器。
6. 整屏遮挡要谨慎：遮住返回按钮会让用户无法退出，需要遮罩时保留顶部可操作区域。
7. 列表加载更多用 `InfiniteScroll` 自带的加载态，不要再叠加 `Loading`，否则会重复显示。
8. 长时间等待（>3 秒）要加文案（「加载中，请稍候」），只有转圈用户不知道在等什么。

## 反例
```tsx
// 错误：请求失败不复位，指示器永远转；按钮里再嵌一个 Loading
<Button loading onClick={load}><Loading /></Button>
```

## 示例
```tsx
import { InfiniteScroll, List, Loading } from 'antd-mobile';
import { useEffect, useState } from 'react';

export function ReviewSection({ goodsId }: { goodsId: string }) {
  const [list, setList] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.reviews({ goodsId })
      .then(setList)
      .catch(() => setList([]))
      .finally(() => setLoading(false));   // 失败也要复位
  }, [goodsId]);

  async function loadMore() {
    const next = await api.reviews({ goodsId, cursor: list.at(-1) });
    setList((prev) => [...prev, ...next.items]);
    setHasMore(next.hasMore);
  }

  return (
    <div>
      {loading ? (
        // 局部等待：保留区块上下文，不盖住整屏
        <div style={{ padding: 24, textAlign: 'center' }}>
          <Loading />
          <div style={{ fontSize: 12, color: 'var(--adm-color-weak)', marginTop: 8 }}>加载中，请稍候</div>
        </div>
      ) : (
        <List>
          {list.map((id) => <List.Item key={id}>{id}</List.Item>)}
        </List>
      )}
      <InfiniteScroll loadMore={loadMore} hasMore={hasMore} />
    </div>
  );
}
```
