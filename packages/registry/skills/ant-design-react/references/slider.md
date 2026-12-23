---
skill: ant-design-react
title: Slider
category: 数据录入
names: [Slider]
summary: 滑动条输入，用于区间筛选与阈值调节等连续数值的可视化选择
---

# `Slider`

> 返回目录：[index.md](../index.md)

## 用途
用拖动的方式选择数值或数值区间，例如价格区间筛选、阈值调节、音量。视觉上是一条带滑块的轨道，可带刻度标记与当前值提示。

## 何时使用 / 何时不用
- 用：数值是连续的，且用户对范围有直觉（价格、时长）。
- 用：需要同时选上下限（`range`）。
- 用：配合刻度表达分档（`marks`）。
- 不用：需要精确输入具体数值 → 用 `InputNumber`。
- 不用：离散且选项有明确语义 → 用 `Radio.Group` 或 `Segmented`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` + `onChange(value)` | 受控值，区间时为数组 | 拖动过程中持续触发，勿在此发请求 |
| `range` | 双滑块区间模式 | 值变为 `[min, max]` 数组 |
| `min` / `max` / `step` | 边界与步长 | 步长过大时拖动会有跳变感 |
| `onChangeComplete` | 松手后触发一次 | 提交/请求应放这里 |
| `marks` | 刻度 `{ [value]: 文案 }` | 刻度值需落在 `step` 网格上 |
| `tooltip.formatter` | 悬浮/拖动提示文案 | 返回 `null` 可隐藏提示 |

## 使用规范
1. 具名导入 `import { Slider } from 'antd'`，`marks` 用对象字面量，键必须是数字。
2. `onChange` 在拖动过程中高频触发，任何请求/写库都必须放 `onChangeComplete` 或自行防抖。
3. `range` 打开后 `value` 是数组，初值也要给数组 `[0, 100]`，否则组件内部纠错会让滑块跳动。
4. `step` 与 `marks` 要相互对齐，刻度不在步长网格上会渲染到错误位置。
5. 在 `Form.Item` 里 `range` 的值类型是数组，`rules` 用 `type: 'array'`；单值用 `type: 'number'`。
6. 移动端触摸区域小，`min/max` 跨度过大时用对数化或改用 `InputNumber` 组合。

## 反例
```tsx
// 错误：在 onChange 里直接请求接口，拖动一次会打出几十个请求；range 初值给了数字
<Slider range value={50} onChange={(v) => fetchList(v)} />
```

## 示例
```tsx
import { Slider } from 'antd';
import { useState } from 'react';

export function PriceRange({ onFilter }: { onFilter: (min: number, max: number) => void }) {
  const [range, setRange] = useState<[number, number]>([0, 1000]);
  return (
    <Slider
      range
      min={0}
      max={5000}
      step={100}
      value={range}
      marks={{ 0: '0', 1000: '1k', 5000: '5k' }}
      tooltip={{ formatter: (v) => `¥${v}` }}
      onChange={(value) => setRange(value as [number, number])}
      onChangeComplete={(value) => onFilter(...(value as [number, number]))}
    />
  );
}
```
