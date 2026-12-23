---
skill: antd-mobile
title: Rate
category: 数据录入
names: [Rate]
summary: 星级评分控件，count 控制星数并支持半星与只读展示
---

# `Rate`

> 返回目录：[index.md](../index.md)

## 用途
用星星表达评分，用于商品评价、服务打分、满意度调研。支持自由评分或半星评分，也支持只读展示（商品详情里的平均分）。它是评价类表单的标配控件，配合 `TextArea` 收评价文字。

## 何时使用 / 何时不用
- 用：用户给商品 / 服务打 1~5 星。
- 用：只读展示已有平均分（`readOnly`）。
- 用：满意度调研（3 星、5 星可选 `count`）。
- 不用：数值型打分（0~100 分），改用 `Slider` 或 `Stepper`。
- 不用：投票式的「赞 / 踩」二选一，改用两个 `Button`。
- 不用：需要用户从一组图标里选一个（非评分语义），改用 `Selector`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `count` | 星星总数 | 默认 5；调研常用 5，个别场景 3 或 10 |
| `value` / `defaultValue` | 当前分值 | 受控配 `onChange` |
| `onChange` | 分值变化回调 | 参数为数值，可在此提交评分 |
| `allowHalf` | 是否允许半星 | 需要 0.5 精度时开启，同时调整展示精度 |
| `readOnly` | 只读 | 展示平均分时必须开启，否则用户能改 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则星星尺寸与未选中态的灰色不生效。
2. 展示平均分要用 `readOnly`，否则用户会误以为自己能改；平均分 4.3 在 `allowHalf` 下需说明取整规则。
3. 评分为 0 时要给出明确文案（「点击星星评分」），不要留一排灰星让用户猜。
4. `onChange` 里可以立即提交，但要让用户能修改，不要评完就锁定并跳转。
5. 星星数量多（>7）时点击区域会变小，移动端不建议超过 5 颗；自定义 `character` 时图标尺寸要与默认星星接近。

## 反例
```tsx
// 错误：展示平均分没有 readOnly，用户能改；评分为 0 时没有任何提示
<Rate value={avgScore} allowHalf />
```

## 示例
```tsx
import { Rate, TextArea, Toast } from 'antd-mobile';
import { useState } from 'react';

const SCORE_TEXT: Record<number, string> = {
  1: '很不满意',
  2: '不满意',
  3: '一般',
  4: '满意',
  5: '非常满意',
};

export function ReviewForm({ orderId }: { orderId: string }) {
  const [score, setScore] = useState(0);
  const [content, setContent] = useState('');

  async function submit() {
    if (score === 0) {
      Toast.show({ content: '请先评分', duration: 1500 });
      return;
    }
    await api.review({ orderId, score, content });
    Toast.show({ content: '评价已提交', duration: 2000 });
  }

  return (
    <div style={{ padding: 16 }}>
      <Rate value={score} onChange={setScore} count={5} />
      {/* 0 分要给明确引导，评完要显示语义文案 */}
      <div style={{ fontSize: 13, color: 'var(--adm-color-weak)', margin: '8px 0 16px' }}>
        {score > 0 ? SCORE_TEXT[score] : '点击星星为本单评分'}
      </div>

      <TextArea
        placeholder="说说这次的体验吧（选填）"
        value={content}
        onChange={setContent}
        maxLength={200}
        showCount
        autoSize
        rows={3}
      />

      <button onClick={submit} style={{ marginTop: 16 }}>提交评价</button>
    </div>
  );
}
```
