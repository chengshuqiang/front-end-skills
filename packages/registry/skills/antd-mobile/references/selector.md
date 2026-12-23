---
skill: antd-mobile
title: Selector
category: 数据录入
names: [Selector]
summary: 标签式单选与多选，options 配 columns 做筛选与偏好选择
---

# `Selector`

> 返回目录：[index.md](../index.md)

## 用途
把候选项渲染成可点击的标签块，支持单选与多选（`multiple`）、多列排布（`columns`）。相比 `Radio` / `Checkbox`，它的点击目标更大、视觉更醒目，适合筛选条件、偏好设置、规格选择这类需要「一眼看到所有选项并快速点选」的场景。

## 何时使用 / 何时不用
- 用：筛选面板里的多选条件（品类、服务标签）。
- 用：偏好设置的单选（价格区间档位）。
- 用：规格 / 属性选择（尺码、颜色），选项少且短。
- 用：选项 3~20 个，需要标签块可视化。
- 不用：选项超过 20 个或需要搜索，改用 `Picker` 或搜索弹层。
- 不用：需要展示每个选项的详细说明（多行描述），改用 `Radio` / `Checkbox` + `List.Item`。
- 不用：只有两个互斥选项且语义是开关，改用 `Switch`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `options` | `{ label, value, disabled? }[]` | 数组必须是新引用，避免原地修改 |
| `value` | 选中值 | 多选为数组，单选为标量，与 `multiple` 一致 |
| `onChange` | 变化回调 | 参数类型随 `multiple` 变化 |
| `multiple` | 是否多选 | 多选时 `value` 必须是数组 |
| `columns` | 每行列数 | 常用 2~3；文案长度不一时会参差 |
| `disabled` | 整体禁用 | 禁用时保留选中展示 |
| `showCheckMark` | 是否显示勾选标记 | 多选场景建议开启，单选可关闭让视觉更轻 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则标签块的边框、选中态底色与间距全部缺失。
2. `multiple` 与 `value` 类型必须匹配：多选传数组、单选传标量，类型错会导致不回显。
3. `value` 数组不要原地 `push` 后直接回写，必须构造新数组，否则不触发重渲染。
4. `options` 每次渲染都新建数组会导致内部比较失效与额外重渲染，用 `useMemo` 缓存。
5. 选项标签文案长度尽量一致，长短混排在 `columns` 布局下会高低不齐。
6. 筛选场景要给「重置」与「确定」按钮，点选即生效容易让用户选错后无法反悔。
7. 选中态不能只靠颜色区分（色弱用户难辨认），保证同时有勾选标记或边框变化。
8. 选项数量多时按业务分组展示（多个 `Selector` + 小标题），一屏 20 个标签难以扫读。

## 反例
```tsx
// 错误：多选却传标量 value；原地 push 后回写不触发渲染
<Selector
  multiple
  value={selected}
  options={options}
  onChange={(v) => { selected.push(v as string); setSelected(selected); }}
/>
```

## 示例
```tsx
import { Selector } from 'antd-mobile';
import { useMemo, useState } from 'react';

const SERVICE_TAGS = [
  { label: '上门取件', value: 'pickup' },
  { label: '七天无理由', value: 'return7' },
  { label: '次日达', value: 'nextday' },
  { label: '包邮', value: 'free' },
  { label: '预售', value: 'presale', disabled: true },
];

export function ServiceFilter({ onChange }: { onChange: (tags: string[]) => void }) {
  const [checked, setChecked] = useState<string[]>([]);
  // options 缓存，避免每次渲染新引用
  const options = useMemo(() => SERVICE_TAGS, []);

  return (
    <Selector
      multiple
      columns={3}
      showCheckMark
      options={options}
      value={checked}
      onChange={(val) => {
        const next = [...(val as string[])];  // 新数组回写
        setChecked(next);
        onChange(next);
      }}
    />
  );
}
```
