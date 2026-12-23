---
skill: antd-mobile
title: CalendarPicker
category: 数据录入
names: [CalendarPicker]
summary: 弹层式的日历选择，single 与 range 两种模式并支持日期标记
---

# `CalendarPicker`

> 返回目录：[index.md](../index.md)

## 用途
以弹层形式呈现日历供用户点选日期，确认后回填。它是 `Calendar` 的弹层封装：页面里只放一个入口行，点击弹出整月日历，选完收起。适合需要「看到整月分布」再决策的字段：请假区间、预约日期、账单周期。`selectionMode` 支持单选与区间。

## 何时使用 / 何时不用
- 用：表单里需要选择日期但希望用户看到整月上下文（周末、节假日分布）。
- 用：选择一段日期区间（请假、出差、账单周期），`selectionMode="range"`。
- 用：需要在日历上标记已有数据（有排班、有记录）。
- 不用：只需选择年月，改用 `Picker`；只需精确到时分，改用 `DatePicker`。
- 不用：日历需要常驻页面（签到页），改用 `Calendar`，避免每次点击都弹层。
- 不用：需要多选不连续日期（如批量选多个日期），用 `Calendar` 自行实现或改用 `Selector` 列表。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `visible` | 是否显示 | 受控，与入口行点击联动 |
| `selectionMode` | `single` / `range` | 默认 `single`；`range` 时值为两个日期 |
| `value` | 当前选中值 | 单选为 `Date`，区间为 `Date[]`，类型要一致 |
| `onConfirm` | 确认回调 | 在这里格式化并回填，区间需校验起止顺序 |
| `onClose` | 关闭回调 | 必须绑定，否则遮罩关不掉 |
| `min` / `max` | 可选范围 | 限制过去 / 未来日期 |
| `renderLabel` | 日期标记 | 渲染小圆点等标记，不要放交互元素 |
| `weekStartsOn` | `Monday` / `Sunday` | 与业务区域习惯一致 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则日历格子宽度、选中态与弹层动画失效。
2. 区间模式选完第一下只是「起点」，必须等第二次点击才算完成；未选完时关闭要清空半截状态，否则下次打开残留。
3. 区间值要校验开始 ≤ 结束，组件交互通常会保证顺序，但受控回填外部数据时仍要校验。
4. `value` 类型必须与模式匹配：`single` 传 `Date`，`range` 传 `Date[]`，类型错会导致选中态不显示。
5. 日期统一用本地时间构造与格式化（`dayjs(d).format('YYYY-MM-DD')`），避免时区差一天。
6. `renderLabel` 里不要放按钮或链接，格子点击会被整格拦截。
7. 弹层高度固定，小屏（iPhone SE）上要确认按钮可见，给弹层限制 `bodyStyle` 高度并让日历区独立滚动。
8. 与 `Form.Item` 组合时，把格式化后的字符串作为字段值，原始 `Date` 只存在于弹层内部状态。

## 反例
```tsx
// 错误：区间模式只回填结束日期；未选完就关闭没有清理半截状态
<CalendarPicker visible selectionMode="range" onConfirm={(v) => setEnd(v as Date[])} />
```

## 示例
```tsx
import { CalendarPicker, List } from 'antd-mobile';
import dayjs from 'dayjs';
import { useState } from 'react';

export function LeaveRangeField() {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<string[]>([]);

  return (
    <>
      <List>
        <List.Item arrow extra={range.length === 2 ? `${range[0]} 至 ${range[1]}` : '请选择'} onClick={() => setOpen(true)}>
          请假区间
        </List.Item>
      </List>

      <CalendarPicker
        visible={open}
        selectionMode="range"
        title="选择请假区间"
        min={new Date()}
        max={dayjs().add(90, 'day').toDate()}
        value={range.length === 2 ? [new Date(range[0]), new Date(range[1])] : undefined}
        onClose={() => setOpen(false)}
        onConfirm={(val) => {
          const dates = val as Date[];
          // 区间必须两段都拿到才回填
          if (dates.length === 2 && dates[0] <= dates[1]) {
            setRange(dates.map((d) => dayjs(d).format('YYYY-MM-DD')));
          }
          setOpen(false);
        }}
      />
    </>
  );
}
```
