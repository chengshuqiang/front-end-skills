---
skill: antd-mobile
title: Calendar
category: 数据展示
names: [Calendar]
summary: 整月日历视图，支持单选与区间选择并用 renderLabel 标记日期
---

# `Calendar`

> 返回目录：[index.md](../index.md)

## 用途
在页面中嵌入一个可翻月的整月日历，用于签到打卡、排期查看、日期标记等场景。它支持单选（`single`）与区间（`range`）两种选择模式，并可通过 `renderLabel` 在日期下方渲染自定义标记（已签到、有课、有活动）。与 `CalendarPicker` 的区别是它直接展示在页面里，而不是弹层中选择。

## 何时使用 / 何时不用
- 用：签到页需要常驻展示整月并标记已签到的日期。
- 用：预约排期页需要用户直接看到整月空闲情况。
- 用：需要区间选择并在页面上直观看到起止日期（`selectionMode="range"`）。
- 不用：只是选择某一天作为表单值，用 `DatePicker` 或 `CalendarPicker` 弹层，别把整月日历塞进表单。
- 不用：需要跨年跨月浏览大量数据，改用列表 + 月份切换，日历翻月成本高。
- 不用：在本来就滚动的容器里再嵌日历，日历自带内部滚动区域，双层滚动会互相抢手势。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `selectionMode` | `single` / `range` | 默认 `single`；`range` 时 `value` 为两个日期的数组 |
| `value` / `defaultValue` | 选中值 | 受控时配合 `onChange`；类型为 `Date`（区间为 `Date[]`） |
| `onChange` | 选中变化回调 | 区间模式下需校验开始早于结束 |
| `min` / `max` | 可选范围 | 用于限制不可选日期，比 `renderLabel` 置灰更可靠 |
| `weekStartsOn` | `Monday` / `Sunday` | 与业务地区习惯一致，海外用户常用 `Sunday` |
| `renderLabel` | 自定义日期标记 | 返回节点渲染在日期下方，不要返回大块内容 |
| `onPageChange` | 翻月回调 | 翻月时按需拉取该月数据，不要一次性拉全年 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则日历的格子宽度与选中态背景不生效。
2. 日历自带内部滚动，不要放进 `PullToRefresh` 内部，下拉手势会被日历的滚动容器截获。
3. 选中后必须给出反馈：`selectionMode="single"` 要有选中底色，`range` 要有起止高亮与中间段浅色，否则用户不知道是否选中。
4. `renderLabel` 里不要放交互元素（按钮、链接），日期格子点击会被整格拦截，导致点不到。
5. 翻月是异步请求时，先展示该月空态/骨架，不要保留上一月的数据，会出现日期错位。
6. `value` 的 `Date` 对象要注意时区：统一用当地 00:00:00 构造（`new Date(y, m, d)`），避免 UTC 偏移导致差一天。
7. 日历高度固定，放在 `Popup` 中时给弹层固定高度并让内部滚动，不要用 `maxHeight` 动态撑开。
8. `min` / `max` 限制比在 `renderLabel` 里做禁用视觉更可靠，不可选日期组件会阻止选择。

## 反例
```tsx
// 错误：用 UTC 字符串构造日期，东八区会差一天；区间模式不校验顺序
<Calendar
  selectionMode="range"
  value={[new Date(start), new Date(end)]}
  onChange={setRange}
/>
```

## 示例
```tsx
import { Calendar } from 'antd-mobile';
import { useState } from 'react';

export function CheckinCalendar({ signedDays }: { signedDays: string[] }) {
  // 用本地时间构造，避免时区导致差一天
  const [value, setValue] = useState<Date | null>(new Date());
  const min = new Date(2026, 0, 1);
  const max = new Date();

  return (
    <Calendar
      selectionMode="single"
      value={value}
      min={min}
      max={max}
      weekStartsOn="Monday"
      onChange={(val) => setValue(val as Date)}
      onPageChange={(year, month) => {
        // 翻月按需拉取该月签到数据，避免一次拉全年
        void api.checkins({ year, month });
      }}
      renderLabel={(date) => {
        const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
        // 标记只用小圆点，不放交互元素
        return signedDays.includes(key)
          ? <span style={{ display: 'block', width: 4, height: 4, borderRadius: 2, background: 'var(--adm-color-primary)', margin: '2px auto 0' }} />
          : null;
      }}
    />
  );
}
```
