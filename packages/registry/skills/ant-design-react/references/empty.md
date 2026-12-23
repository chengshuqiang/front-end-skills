---
skill: ant-design-react
title: Empty
category: 数据展示
names: [Empty]
summary: 空数据占位组件，用插图与说明替代空白区域并引导下一步操作
---

# `Empty`

> 返回目录：[index.md](../index.md)

## 用途
在数据为空、搜索无结果或权限不足时给出明确占位，例如「暂无订单」。视觉上是一张淡色插图配说明文案，下方可挂引导按钮。

## 何时使用 / 何时不用
- 用：列表/卡片区域确实没有数据，需要说明「为什么空」。
- 用：搜索无结果，需要引导清空筛选条件。
- 用：首次使用、需要引导创建第一条数据。
- 不用：数据仍在加载 → 用 `Skeleton` 或 `Spin`。
- 不用：只想给一行说明 → 用 `Typography.Text` 更轻。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `description` | 说明文案，可传节点 | 默认「暂无数据」，建议写业务语义 |
| `image` | 插图地址或内置图 | `Empty.PRESENTED_IMAGE_SIMPLE` 更紧凑 |
| `imageStyle` | 插图的样式 | 小容器里需缩小高度 |
| `children` | 底部操作区 | 放「新建」「清空筛选」等引导按钮 |
| `Table` / `List` 的内置空态 | 通过 `locale.emptyText` 定制 | 在 `ConfigProvider` 全局设置更统一 |

## 使用规范
1. 具名导入 `import { Empty } from 'antd'`，内置图用 `Empty.PRESENTED_IMAGE_SIMPLE`。
2. 文案要区分场景：无数据写「还没有订单」，搜索无结果写「没有匹配的订单，试试清空筛选」。
3. 空态必须给下一步动作（新建/清空筛选），只放插图和「暂无数据」等于死胡同。
4. 加载过程中不要渲染 `Empty`，否则会先闪一下空态再出现数据。
5. 表格/列表的空态优先用 `ConfigProvider` 的 `renderEmpty` 统一，而不是每处手写。
6. 小卡片内的空态用 `PRESENTED_IMAGE_SIMPLE` 并限制图片高度，避免撑破容器。

## 反例
```tsx
// 错误：加载中与空数据共用同一个分支，请求未回来就闪出「暂无数据」
{list.length === 0 && <Empty />}
```

## 示例
```tsx
import { Button, Empty } from 'antd';

export function OrderEmpty({ keyword, onCreate, onReset }: {
  keyword: string;
  onCreate: () => void;
  onReset: () => void;
}) {
  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description={keyword ? `没有匹配「${keyword}」的订单` : '还没有创建任何订单'}
    >
      <Button type={keyword ? 'default' : 'primary'} onClick={keyword ? onReset : onCreate}>
        {keyword ? '清空筛选' : '新建订单'}
      </Button>
    </Empty>
  );
}
```
