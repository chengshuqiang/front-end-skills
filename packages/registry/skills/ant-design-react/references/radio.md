---
skill: ant-design-react
title: Radio
category: 数据录入
names: [Radio, Radio.Group]
summary: 少量互斥选项的单选控件，可切换为按钮组样式表达紧凑切换
---

# `Radio` / `Radio.Group`

> 返回目录：[index.md](../index.md)

## 用途
在少量互斥选项中选一个，例如性别、类型、结算方式。视觉上是圆形选择点，横向或纵向排列；`optionType="button"` 时变成一组相连的按钮，用于紧凑切换。

## 何时使用 / 何时不用
- 用：选项 2~5 个且互斥。
- 用：需要一眼看全所有选项（不必展开下拉）。
- 用：用按钮组表达「切换视图/粒度」这类高频动作。
- 不用：选项超过 6 个 → 用 `Select`。
- 不用：需要多选 → 用 `Checkbox.Group`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `Radio.Group` 的 `value` + `onChange(e)` | 受控值，取值 `e.target.value` | 受控必须成对，`value` 类型要与子项一致 |
| `options` | `{ label, value, disabled }[]` | 比手写 `Radio` 子项更易维护 |
| `optionType` | `default` / `button` | 设为 `button` 时外观变成按钮组 |
| `buttonStyle` | `outline` / `solid` | 仅 `optionType="button"` 生效 |
| `Radio` 的 `checked` | 单独的受控开关 | 独立使用时用 `checked`，不是 `value` |
| `disabled` | 禁用，可整体或单个设置 | 禁用项仍显示但不可切换 |

## 使用规范
1. 具名导入 `import { Radio } from 'antd'`，分组用 `Radio.Group`，不要 `import { Group }`。
2. 分组用 `value`，单个 `Radio` 用 `checked`，两种受控写法不能混着写在一个组里。
3. `value` 的类型必须与选项一致：数字 `1` 与字符串 `'1'` 不相等，会出现「点了没选中」。
4. 放进 `Form.Item` 时不要再传 `value/onChange`，否则覆盖表单托管导致值不更新。
5. 切换到按钮组后仍应保留 `aria-label` 或用 `options` 的 `label`，纯图标按钮缺可读文案。
6. 选项文案要短（≤6 字），按钮组过长在窄屏会换行错位，改用 `Segmented` 或 `Select`。

## 反例
```tsx
// 错误：初值是数字 1，选项 value 是字符串 '1'，永远不显示选中
<Radio.Group value={1} options={[{ label: '月付', value: '1' }]} />
```

## 示例
```tsx
import { Radio } from 'antd';
import { useState } from 'react';

type Cycle = 'month' | 'quarter' | 'year';

export function CycleSwitch({ onCycle }: { onCycle: (c: Cycle) => void }) {
  const [cycle, setCycle] = useState<Cycle>('month');
  return (
    <Radio.Group
      value={cycle}
      optionType="button"
      buttonStyle="solid"
      options={[
        { label: '按月', value: 'month' }, { label: '按季', value: 'quarter' }, { label: '按年', value: 'year' },
      ]}
      onChange={(e) => {
        setCycle(e.target.value as Cycle);
        onCycle(e.target.value as Cycle);
      }}
    />
  );
}
```
