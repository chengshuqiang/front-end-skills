---
skill: antd-mobile
title: Slider
category: 数据录入
names: [Slider]
summary: 连续数值滑块，显式给出 min、max、step 并配合输入框精确取值
---

# `Slider`

> 返回目录：[index.md](../index.md)

## 用途
用拖动方式在一定区间内取值，适合价格区间、时长、亮度、音量等连续或半连续数值。移动端拖动比输入更符合直觉，尤其在难以精确敲数字的场合。需要精确值时通常同时提供一个数字输入框与滑块联动。

## 何时使用 / 何时不用
- 用：价格区间筛选（0~1000 元）。
- 用：时长、距离、数量的粗调。
- 用：需要同时给出区间两端的双滑块（`range`）。
- 不用：需要精确到个位的数值（库存、件数），改用 `Stepper` 或 `Input`。
- 不用：选项是离散枚举（尺码、颜色），改用 `Selector`。
- 不用：只需要在几个固定档位里选一个（低 / 中 / 高），改用 `Radio` 或 `Selector` 更明确。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` / `defaultValue` | 当前值；`range` 时为两元素数组 | 受控配 `onChange` |
| `onChange` | 拖动过程中持续触发 | 高频触发，不要在里面直接发请求 |
| `onAfterChange` | 拖动结束触发 | 在这里发起筛选请求 |
| `min` / `max` | 区间端点 | 必须显式设置，避免默认区间与业务不符 |
| `step` | 步长 | 价格场景常用 10 / 50，过小的 step 难精确拖动 |
| `range` | 是否双滑块 | 区间筛选必须开启，`value` 改为数组 |
| `ticks` | 刻度标记 | 显示刻度会让用户知道档位分布 |
| `disabled` | 禁用 | 禁用时保留当前值展示 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则滑块的轨道、手柄尺寸与拖动反馈全部失效。
2. `min` / `max` / `step` 必须显式给出：默认值可能与业务不符（如价格上限变成 100），导致用户拖不到目标区间。
3. `onChange` 在拖动过程中高频触发（每帧），只用来更新本地展示；请求放到 `onAfterChange` 或做防抖。
4. 需要精确输入时同时给 `Input`，两者双向同步，并处理「输入值超界时 clamp」。
5. `range` 模式的 `value` 必须是数组且已排序，`[max, min]` 的顺序会导致手柄位置错乱。
6. 滑块手柄的可点区域比视觉小，容器高度要给足（≥40px），否则边缘区域拖不动。
7. 数值展示要带单位（元、分钟），只有数字用户不知道含义。
8. 滑块值改变后若触发列表刷新，要保留滚动位置并给加载反馈，避免用户以为筛选没生效。

## 反例
```tsx
// 错误：不设 min/max/step；在 onChange 里直接发筛选请求，拖动一次发几十个
<Slider value={price} onChange={(v) => api.filter({ price: v })} />
```

## 示例
```tsx
import { Slider } from 'antd-mobile';
import { useState } from 'react';

export function PriceFilter({ onFilter }: { onFilter: (range: [number, number]) => void }) {
  const [range, setRange] = useState<[number, number]>([0, 500]);

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, fontSize: 14 }}>
        价格区间：{range[0]} - {range[1]} 元
      </div>

      <Slider
        range
        min={0}          // 显式给区间
        max={1000}
        step={50}        // 步长与业务档位一致
        ticks
        value={range}
        onChange={(val) => setRange(val as [number, number])}   // 只更新本地展示
        onAfterChange={(val) => onFilter(val as [number, number])} // 拖动结束才请求
      />
    </div>
  );
}
```
