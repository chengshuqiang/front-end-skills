---
skill: ant-design-react
title: Segmented
category: 数据录入
names: [Segmented]
summary: 分段控件，用于在少量互斥视图间快速切换，如日/周/月与列表/卡片
---

# `Segmented`

> 返回目录：[index.md](../index.md)

## 用途
在一小组互斥项之间切换，视觉上是一条带滑动高亮的胶囊分段条。适合「日/周/月」这类粒度切换，或「列表/卡片」视图切换，比 `Tabs` 更轻，不承载内容区。

## 何时使用 / 何时不用
- 用：2~5 个互斥的展示粒度或视图模式。
- 用：切换高频、需要紧凑占位（工具栏右侧）。
- 用：选项可带图标（`{ label, value, icon }`）。
- 不用：切换后要渲染不同内容面板 → 用 `Tabs`。
- 不用：选项较多或需搜索 → 用 `Select`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` + `onChange(value)` | 受控值，回调是选中项的 `value` | 不同于 `Radio` 的 `e.target.value` |
| `options` | `string[]` 或 `{ label, value, icon }[]` | 纯字符串时 `value` 与 `label` 相同 |
| `block` | 撑满父容器宽度 | 常用于抽屉/移动端 |
| `size` | `large` / `middle` / `small` | 工具栏里用 `small` |
| `disabled` | 禁用整个控件 | 也可在单个选项上传 `disabled` |

## 使用规范
1. 具名导入 `import { Segmented } from 'antd'`，选项类型用 `SegmentedProps['options']`。
2. `onChange` 直接拿到 `value`，不要照抄 `Radio` 的 `e.target.value` 写法。
3. `value` 类型要与 `options` 一致，数字与字符串混用会导致高亮框消失。
4. 切换即触发数据请求时要做竞态保护（`AbortController` 或请求序号），快速连点会覆盖结果。
5. 选项文案极短（2~4 字），过长会撑破胶囊；图标 + 文案时注意窄屏降级为纯图标。
6. 不要把它当导航用：需要路由或内容面板切换请用 `Tabs`，否则刷新后状态无法恢复。

## 反例
```tsx
// 错误：onChange 里取 e.target.value（Segmented 没有该结构）；快速切换无竞态保护
<Segmented options={['day', 'week']} onChange={(e) => load(e.target.value)} />
```

## 示例
```tsx
import { Segmented } from 'antd';
import { useState } from 'react';

type Granularity = 'day' | 'week' | 'month';

export function GranularitySwitch({ onLoad }: { onLoad: (g: Granularity) => void }) {
  const [value, setValue] = useState<Granularity>('day');
  return (
    <Segmented<Granularity>
      size="small"
      value={value}
      options={[
        { label: '日', value: 'day' },
        { label: '周', value: 'week' },
        { label: '月', value: 'month' },
      ]}
      onChange={(next) => {
        setValue(next);
        onLoad(next);
      }}
    />
  );
}
```
