---
skill: ant-design-react
title: ColorPicker
category: 数据录入
names: [ColorPicker]
summary: 颜色选择器，用于主题色、标签色与图表配色等需要取色值的字段
---

# `ColorPicker`

> 返回目录：[index.md](../index.md)

## 用途
采集颜色值，例如主题色、标签背景、图表系列色。视觉上是一个色块按钮，点开后是带色相条与透明度条的取色面板，右侧可显示十六进制文案。

## 何时使用 / 何时不用
- 用：需要用户自定义颜色（品牌色、看板配色）。
- 用：需要预设色板收敛可选范围（`presets`）。
- 用：需要透明度（`disabledAlpha={false}`）。
- 不用：只能从设计规范里的几个色中选 → 用 `Radio.Group` 配色块。
- 不用：只是状态语义色（成功/警告）→ 用 `Tag` 的预设 `color`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` + `onChange(color)` | 受控值，回调 `AggregationColor` 对象 | 取值用 `color.toHexString()`，不要直接存对象 |
| `onChangeComplete(color)` | 拖拽结束才触发 | 适合做「取色后立刻保存」的场景 |
| `presets` | 预设色板 `[{ label, colors }]` | 用 `disabledAlpha` 时色板只留十六进制 |
| `showText` | 按钮上显示色值文案 | 面板占宽，窄容器里不要开 |
| `disabledAlpha` | 禁用透明度 | 默认 `true`，需要半透明才置 `false` |
| `format` | 输出格式 `hex` / `rgb` / `hsl` | 与后端存储格式对齐 |

## 使用规范
1. 具名导入 `import { ColorPicker } from 'antd'`，不要为了取色引入整包。
2. `value` 既可以是 CSS 字符串也可以是颜色对象，但受控时统一成一种，混用会导致面板回显错乱。
3. 提交前必须归一化格式：`onChange` 给的对象直接塞进 JSON 会变成空对象，用 `toHexString()`。
4. 需要「边拖边保存」时用 `onChangeComplete`，只用 `onChange` 会打出大量重复请求。
5. `disabledAlpha` 与 `format` 要一致：禁用透明度却输出 `rgba` 会带上无效 alpha。
6. 颜色值是用户输入，服务端要再校验正则（`^#[0-9a-fA-F]{6}$`），否则可能注入到内联样式。

## 反例
```tsx
// 错误：把颜色对象直接存进 state 又当字符串用；每次拖动都请求后端
<ColorPicker value={color} onChange={(c) => setColor(c)} onOpenChange={save} />
```

## 示例
```tsx
import { ColorPicker } from 'antd';
import { useState } from 'react';

export function ThemeColor({ value, onPick }: { value: string; onPick: (hex: string) => void }) {
  const [color, setColor] = useState(value);
  return (
    <ColorPicker
      value={color}
      showText
      disabledAlpha
      presets={[{ label: '品牌色', colors: ['#1677ff', '#52c41a', '#faad14', '#f5222d'] }]}
      onChange={(c) => setColor(c.toHexString())}
      onChangeComplete={(c) => onPick(c.toHexString())}
    />
  );
}
```
