---
skill: ant-design-react
title: Pagination
category: 导航
names: [Pagination]
summary: 列表分页器，用于长列表的页码切换、每页条数调整与总数展示
---

# `Pagination`

> 返回目录：[index.md](../index.md)

## 用途
在长列表底部切换页码、调整每页条数并展示总数。视觉上是「上一页 / 页码 / 下一页」的横向控件，可带每页条数下拉与快速跳页输入框。

## 何时使用 / 何时不用
- 用：服务端分页的列表、表格、搜索结果。
- 用：需要让用户调整每页条数（`showSizeChanger`）。
- 用：需要明确展示总条数（`showTotal`）。
- 不用：数据量小（<20 条）→ 直接全量展示或 `hideOnSinglePage`。
- 不用：无限滚动/移动端信息流 → 用滚动加载。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `current` + `onChange(page, pageSize)` | 受控当前页 | 受控后必须写回，否则页码不动 |
| `pageSize` / `pageSizeOptions` | 每页条数与可选项 | 与 `onChange` 的第二个参数同步更新 |
| `total` | 数据总条数 | 是总条数，不是总页数 |
| `showSizeChanger` | 显示每页条数选择 | 数据少时可关闭 |
| `showTotal` | 总数文案函数 | `(total) => \`共 ${total} 条\`` |
| `showQuickJumper` | 快速跳页输入框 | 页码多（>10 页）时再开 |

## 使用规范
1. 具名导入 `import { Pagination } from 'antd'`，`Table` 场景优先用表格内置 `pagination` 保持一致。
2. `current` 与 `pageSize` 必须成对受控：只更新 `current` 会在切换每页条数后停在错误的页码。
3. 翻页后滚动回列表顶部（`window.scrollTo`），否则用户会停在页面底部看不到新数据。
4. 筛选条件变化时把 `current` 重置为 1，否则可能落到超出总页数的空页。
5. `total` 传服务端总条数，前端分页时才传数组长度，混用会让页码数量算错。
6. 服务端页码从 1 开始还是从 0 开始要与后端对齐，偏移一位会导致首尾各丢一页。

## 反例
```tsx
// 错误：只受控 current 不更新 pageSize；翻页后没有滚动回顶部
<Pagination current={page} pageSize={size} total={total} onChange={setPage} />
```

## 示例
```tsx
import { Pagination } from 'antd';
import { useState } from 'react';

export function ListPager({ total, onQuery }: { total: number; onQuery: (p: number, s: number) => void }) {
  const [state, setState] = useState({ page: 1, size: 20 });

  return (
    <Pagination
      current={state.page}
      pageSize={state.size}
      total={total}
      showSizeChanger
      showTotal={(t) => `共 ${t} 条`}
      onChange={(page, size) => {
        const next = { page: size !== state.size ? 1 : page, size };
        setState(next);
        onQuery(next.page, size);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    />
  );
}
```
