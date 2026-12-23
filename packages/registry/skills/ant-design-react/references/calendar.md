---
skill: ant-design-react
title: Calendar
category: 数据展示
names: [Calendar]
summary: 月历视图容器，用于排班、日程与按日期聚合数据的面板式展示
---

# `Calendar`

> 返回目录：[index.md](../index.md)

## 用途
以月历网格展示按日期聚合的数据，例如排班表、日程、每日统计。视觉上是七列日期格子，格子内可自定义标记，顶部有年月切换。

## 何时使用 / 何时不用
- 用：数据天然按天组织，需要一眼看整月分布。
- 用：需要在格子里展示多条标记（班次、会议）。
- 用：需要点击某天展开详情。
- 不用：只需选一个日期 → 用 `DatePicker`。
- 不用：数据是时序而非按天聚合 → 用 `Timeline` 或折线图。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` + `onChange(date)` | 受控当前日期，dayjs 对象 | 选中态与展示月份都受它控制 |
| `onPanelChange(date, mode)` | 年月或模式切换 | 受控时必须写回 `value`/`mode` |
| `cellRender` | `(current, info) => ReactNode` | v5.4+ 替代 `dateCellRender` |
| `fullscreen` | 全屏月历或卡片式 | 默认 `true`，侧栏里用 `false` |
| `mode` | `month` / `year` | 受控时要配 `onPanelChange` |
| `validRange` | 可显示的日期范围 | 超出范围的日子仍显示但灰化 |

## 使用规范
1. 具名导入 `import { Calendar } from 'antd'`，`cellRender` 返回节点要带 `key`。
2. `value` 是 dayjs 对象，从接口回填先 `dayjs(dateStr)`，字符串会导致头部显示异常。
3. `cellRender` 在每个格子都会执行，不要在里面发请求或做重计算，按天预聚合数据再查表。
4. `fullscreen={false}` 时高度由内容决定，格子里放太多条目会把卡片撑高，需限制条数。
5. 受控 `mode` 时必须在 `onPanelChange` 里回写，否则点「年」视图会立刻弹回月视图。
6. 跨月补位的格子也会渲染，判断 `current.month() !== value.month()` 后再隐藏标记。

## 反例
```tsx
// 错误：cellRender 里按天发请求；value 传字符串导致头部与选中态错乱
<Calendar value="2024-05-01" cellRender={(d) => <DayDetail date={d} />} />
```

## 示例
```tsx
import { Calendar, Tag } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useState } from 'react';

type Duty = { date: string; shift: string };
export function DutyCalendar({ duties }: { duties: Duty[] }) {
  const [value, setValue] = useState<Dayjs>(dayjs());
  const map = new Map(duties.map((d) => [d.date, d.shift]));

  return (
    <Calendar
      value={value}
      fullscreen={false}
      onSelect={(date, info) => info.source === 'date' && setValue(date)}
      cellRender={(current, info) => {
        if (info.type !== 'date') return info.originNode;
        const shift = map.get(current.format('YYYY-MM-DD'));
        return shift ? <Tag color="blue">{shift}</Tag> : null;
      }}
    />
  );
}
```
