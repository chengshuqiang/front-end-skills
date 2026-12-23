---
skill: ant-design-react
title: Grid.useBreakpoint()
category: hooks / 实例 API / 图标
names: [Grid.useBreakpoint()]
summary: 在 JS 中读取当前响应式断点，用于按屏幕宽度切换组件行为与布局结构
---

# `Grid.useBreakpoint()`

> 返回目录：[index.md](../index.md)

## 用途
在 JS 里拿到当前命中的断点集合，用于按屏幕宽度切换组件行为，例如窄屏把 `Table` 换成卡片列表、移动端收起侧栏。它不渲染元素，只返回一组布尔值。

## 何时使用 / 何时不用
- 用：同一份数据要在不同宽度下用完全不同的组件渲染。
- 用：移动端需要减少列数或隐藏次要信息。
- 用：需要按断点决定弹窗用 `Modal` 还是 `Drawer`。
- 不用：只需改列宽/间距 → 用 `Col` 的响应式对象，纯 CSS 更快。
- 不用：只需隐藏元素 → 用 CSS 媒体查询，避免额外渲染。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `Grid.useBreakpoint()` | 返回 `{ xs, sm, md, lg, xl, xxl }` | 每个值是 `boolean \| undefined` |
| `screens.md` | 是否 ≥768px | 首次渲染可能为 `undefined` |
| 断点阈值 | `xs:0` `sm:576` `md:768` `lg:992` `xl:1200` `xxl:1600` | 与服务端约定的栅格一致 |

## 使用规范
1. 具名导入 `import { Grid } from 'antd'`，用 `const screens = Grid.useBreakpoint()`。
2. 首帧读不到真实宽度：SSR 与首次渲染时值是 `undefined`，判断写成 `screens.md === false` 而不是 `!screens.md`。
3. 条件渲染的分支要保证数据结构一致，切换到移动端布局时不要把已加载的数据丢掉。
4. 需要多个断点组合时自己推导（如 `screens.lg ? 'wide' : 'narrow'`），不要在多处重复判断。
5. 与 `Col` 的响应式并存时，两者阈值必须同源，避免 JS 与 CSS 判断不一致导致布局跳变。
6. 该 hook 会订阅 resize，尽量在容器组件里调用一次再通过 props 传递，避免每个子组件都订阅。

## 反例
```tsx
// 错误：用 !screens.md 判断，首帧 undefined 会被当成移动端，导致闪一下卡片布局
{screens.md ? <Table /> : <CardList />}
```

## 示例
```tsx
import { Grid, Table } from 'antd';

type Row = { id: string; name: string; amount: number };

export function ResponsiveList({ rows }: { rows: Row[] }) {
  const screens = Grid.useBreakpoint();
  const isNarrow = screens.md === false;

  if (screens.md === undefined) return null;

  return isNarrow ? (
    <div>
      {rows.map((r) => (
        <div key={r.id} style={{ padding: 12, borderBottom: '1px solid #f0f0f0' }}>
          {r.name} · ¥{r.amount}
        </div>
      ))}
    </div>
  ) : (
    <Table<Row> rowKey="id" dataSource={rows} pagination={false}
      columns={[{ title: '名称', dataIndex: 'name' }, { title: '金额', dataIndex: 'amount' }]} />
  );
}
```
