---
skill: antd-mobile
title: Pagination
category: 导航
names: [Pagination]
summary: 页码翻页控件，仅用于报表类浏览，信息流改用无限滚动
---

# `Pagination`

> 返回目录：[index.md](../index.md)

## 用途
按页码浏览分页数据的控件，显示总页数、当前页并支持前后翻页。移动端使用场景有限，主要出现在报表、账单明细、后台型页面等用户可以接受「一页一页翻」的浏览场景。信息流类页面不应该用它，而应使用 `InfiniteScroll` 增量加载。

## 何时使用 / 何时不用
- 用：报表、账单、明细列表等需要「跳回第几页」的场景。
- 用：数据总量明确（如共 12 页）且用户会来回对照。
- 用：内嵌在 App 中的后台型 H5 页面。
- 不用：移动端信息流（商品流、动态流），翻页会打断浏览，改用 `InfiniteScroll`。
- 不用：需要下拉刷新的列表，`Pagination` 与下拉刷新语义冲突。
- 不用：数据量小于 10 条，直接全部展示，分页控件毫无价值。
- 不用：桌面端 `antd` 的 `Pagination` 与本站混用，尺寸与跳页交互不一致。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `total` | 总条数 | 必填，一般来自接口返回 |
| `current` | 当前页码 | 受控配 `onChange`，从 1 开始 |
| `pageSize` | 每页条数 | 必须与请求参数一致，否则页码与真实数据错位 |
| `onChange` | 页码变化回调 | 参数为目标页码，在此发起请求 |
| `mode` | `button` / `number` | 具体取值以安装版本为准；页数多时用数字模式 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则页码按钮的点击态与间距不统一。
2. `pageSize` 必须与后端请求参数完全一致，前端改页大小但没同步请求参数会导致翻页后数据重复。
3. 翻页请求期间要让内容区给出加载反馈（`Skeleton` 或行内 `Loading`），不要留旧数据让用户以为没翻。
4. 翻页后页面要回到列表顶部，否则用户停留在上一页的滚动位置会困惑。
5. `Pagination` 固定在列表底部，注意与底部 `TabBar`、安全区的间距，避免被遮挡。
6. 页码是全局状态时不要放进深层的子组件里维护，容易与 URL 上的页码不同步。
7. 与浏览器返回键配合时把页码写进 URL query，否则返回列表会回到第一页。
8. 移动端页码按钮点击区域偏小，可通过容器 `padding` 扩大命中区域，但不要改变视觉间距。

## 反例
```tsx
// 错误：前端改了 pageSize 但请求仍用 20，翻页后数据错位；翻页不回到顶部
<Pagination total={total} current={page} pageSize={10} onChange={setPage} />
```

## 示例
```tsx
import { List, Loading, Pagination } from 'antd-mobile';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const PAGE_SIZE = 10;

export function BillList() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') ?? 1);        // 页码写进 URL，返回可复原
  const [rows, setRows] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setLoading(true);
    // pageSize 与请求参数严格一致
    api.bills({ page, pageSize: PAGE_SIZE })
      .then((res) => {
        setRows(res.items);
        setTotal(res.total);
      })
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div>
      {loading ? <Loading /> : <List>{rows.map((r) => <List.Item key={r}>{r}</List.Item>)}</List>}

      <Pagination
        total={total}
        current={page}
        pageSize={PAGE_SIZE}
        onChange={(next) => {
          setParams({ page: String(next) });
          window.scrollTo({ top: 0 });   // 翻页回到顶部
        }}
      />
    </div>
  );
}
```
