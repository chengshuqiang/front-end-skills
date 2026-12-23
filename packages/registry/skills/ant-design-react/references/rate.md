---
skill: ant-design-react
title: Rate
category: 数据录入
names: [Rate]
summary: 星级评分控件，支持半星与自定义图标，用于满意度与优先级打分
---

# `Rate`

> 返回目录：[index.md](../index.md)

## 用途
用星级表达主观评价或权重，例如满意度打分、重要性标记。视觉上是一排可点亮的星星，支持半星与悬浮提示文案，只读时退化为纯展示。

## 何时使用 / 何时不用
- 用：1~10 星的主观评分（满意度、体验分）。
- 用：需要半星粒度（`allowHalf`）。
- 用：只读展示评价结果（`disabled`）。
- 不用：需要精确数值输入 → 用 `InputNumber` 或 `Slider`。
- 不用：需要互斥的文字选项 → 用 `Radio.Group`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` + `onChange(value)` | 受控值，`number` | 未评分时为 `0`，不是 `null` |
| `count` | 星星总数 | 默认 `5`，改总数要同步调校验上限 |
| `allowHalf` | 允许半星（步长 0.5） | 与 `value` 精度一致，否则显示错位 |
| `character` | 自定义图标节点 | 自定义后不再继承内置尺寸，需自设字号 |
| `tooltips` | 每颗星的悬浮文案数组 | 长度需等于 `count` |
| `disabled` | 只读展示 | 只读时不能点击，但保留色值 |

## 使用规范
1. 具名导入 `import { Rate } from 'antd'`，自定义图标从 `@ant-design/icons` 具名引入。
2. 未评分是 `0`，提交前用 `value > 0` 判断，`!value` 会把合法值当空但语义易混。
3. `allowHalf` 与后端精度必须一致：后端只存整数时不要开半星，否则提交 3.5 会被截断。
4. `tooltips` 数量与 `count` 对齐，缺一项会显示 `undefined`。
5. 只读场景用 `disabled`，不要用 `onChange={() => {}}` 假装只读，可访问性上仍是可交互控件。
6. 在 `Form.Item` 里用 `rules={[{ type: 'number', min: 1 }]}` 保证必评。

## 反例
```tsx
// 错误：开了半星但后端只存整数；只读却用空 onChange 冒充，键盘仍能改值
<Rate allowHalf value={score} onChange={() => {}} />
```

## 示例
```tsx
import { Rate } from 'antd';
import { useState } from 'react';

export function Satisfaction({ onRate }: { onRate: (score: number) => void }) {
  const [score, setScore] = useState(0);
  return (
    <div>
      <Rate
        value={score}
        count={5}
        allowHalf
        tooltips={['很差', '较差', '一般', '满意', '非常满意']}
        onChange={(value) => {
          setScore(value);
          onRate(value);
        }}
      />
      <span style={{ marginLeft: 8 }}>{score > 0 ? `${score} 分` : '请评分'}</span>
    </div>
  );
}
```
