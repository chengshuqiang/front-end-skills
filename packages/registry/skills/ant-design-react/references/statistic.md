---
skill: ant-design-react
title: Statistic
category: 数据展示
names: [Statistic, Statistic.Countdown]
summary: 指标数值展示组件，带前后缀与精度控制，用于仪表盘关键数字
---

# `Statistic` / `Statistic.Countdown`

> 返回目录：[index.md](../index.md)

## 用途
突出展示一个关键数值，例如今日订单数、成交额、剩余时间。视觉上是「标签 + 大号数字 + 前后缀」的组合，数字可带千分位与固定小数位。

## 何时使用 / 何时不用
- 用：仪表盘顶部核心指标。
- 用：金额、百分比等需要统一小数位的数字。
- 用：倒计时（活动剩余时间、验证码重发）。
- 不用：需要趋势对比 → 用图表或 `Statistic` 配箭头图标。
- 不用：数值只是一行文本 → 直接用 `Typography.Text`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` | 数值或 `string` | 倒计时的 `value` 是目标时间 |
| `precision` | 小数位数 | 金额统一 `2`，比例可用 `1` |
| `prefix` / `suffix` | 前缀（货币符号）与后缀（单位） | 只放符号与单位，不要放长文案 |
| `formatter` | 自定义格式化函数 | 覆盖默认千分位，需自己处理缩写 |
| `valueStyle` | 数值样式 | 负数用 `colorError` token 着色 |
| `Statistic.Countdown` | `value` + `format` + `onFinish` | 到期触发 `onFinish`，需自行停止展示 |

## 使用规范
1. 具名导入 `import { Statistic } from 'antd'`，倒计时用 `Statistic.Countdown` 属性访问。
2. 金额与比例固定 `precision`，同一看板内小数位必须一致，否则换行对不齐。
3. 单位放 `suffix` 而不是拼进 `value`，否则千分位与单位会连在一起。
4. 大数（亿级）用 `formatter` 转成「1.2 亿」，默认千分位在小卡片里会溢出。
5. 倒计时到期在 `onFinish` 里刷新状态并停止展示，不要让它持续显示 `00:00:00`。
6. 指标为空用 `-` 或 `Skeleton` 占位，显示 `0` 会让用户误以为真实值为零。

## 反例
```tsx
// 错误：单位拼进 value 导致千分位与单位粘连；倒计时到期后继续显示 0
<Statistic value={`${amount}元`} />
```

## 示例
```tsx
import { Card, Statistic } from 'antd';

export function DashboardHead({ gmv, rate, endAt }: { gmv: number; rate: number; endAt: number }) {
  return (
    <Card>
      <Statistic title="今日成交额" value={gmv} precision={2} prefix="¥" />
      <Statistic title="支付转化率" value={rate} precision={1} suffix="%" />
      <Statistic.Countdown
        title="活动剩余"
        value={endAt}
        format="HH:mm:ss"
        onFinish={() => console.info('活动结束')}
      />
    </Card>
  );
}
```
