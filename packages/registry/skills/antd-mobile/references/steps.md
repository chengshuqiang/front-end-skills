---
skill: antd-mobile
title: Steps
category: 导航
names: [Steps]
summary: 流程进度展示，current 由后端状态映射并支持竖向排列
---

# `Steps`

> 返回目录：[index.md](../index.md)

## 用途
展示流程所处的阶段与已完成的历史节点：下单流程（提交 → 支付 → 发货 → 完成）、审核流程（提交 → 初审 → 复审 → 通过）、物流轨迹。它让用户明白「现在到哪一步、下一步是什么、什么时候能结束」。竖向排列适合步骤多或有描述的流程。

## 何时使用 / 何时不用
- 用：订单状态流转、审批进度展示。
- 用：物流 / 处理轨迹，每步带时间描述。
- 用：注册、开户等多步骤流程的进度提示。
- 不用：需要用户点击切换步骤（多步表单），改用分步表单或 `Tabs`，`Steps` 不可点击。
- 不用：步骤超过 5 个且需要横向排列，移动端会换行错位，改用 `direction="vertical"`。
- 不用：展示的是并列的多个状态（不是前后顺序），改用 `List` 或 `Tag`。
- 不用：需要进度条的量化百分比，改用 `ProgressBar`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `current` | 当前步骤索引（从 0 开始） | 必须由后端状态映射，前端不要自造 |
| `direction` | `horizontal` / `vertical` | 步骤超过 4 个或有描述时用 `vertical` |
| `Steps.Step` `title` | 步骤名称 | 2~6 个汉字，横向排列时更要精简 |
| `Steps.Step` `description` | 步骤说明 | 放时间、操作人、备注；竖向排列才放得下 |
| `Steps.Step` `status` | 单步状态覆盖 | 如失败步骤单独标错误态（具体取值以安装版本为准） |
| `Steps.Step` `icon` | 自定义图标 | 传 `antd-mobile-icons` 节点替换默认序号 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则连接线、圆点与完成态颜色全部不生效。
2. `current` 必须由后端状态码映射成索引（如 `STATUS_INDEX[order.status]`），前端按时间推算会在状态回退时显示错误进度。
3. 横向排列时步骤数不超过 4 个，且有文案的步骤不超过 2 个，否则文案会重叠。
4. 竖向排列时把时间与操作人放在 `description`，不要塞进 `title`。
5. 失败 / 异常步骤要用 `status` 单独标出并在下方给重试入口，全部显示为灰色完成会让用户误以为正常。
6. 已完成步骤与当前步骤的颜色要能从 `--adm-color-primary` 体系区分，不要用自定义色值破坏主题一致性。
7. `Steps` 放在长页面的中段时，页面加载后要保证节点顺序与后端返回一致，前端不要重新排序。
8. 步骤列表较长（如物流轨迹 20+ 条）时外面套可折叠容器，默认只展示最近 3 条。

## 反例
```tsx
// 错误：前端按时间推算当前步骤，状态回退后进度显示错误；6 个步骤横向排列挤压换行
<Steps current={Math.min(dayDiff, 6)}>
  {sixSteps.map((s) => <Steps.Step key={s} title={s} description="很长很长的描述文案" />)}
</Steps>
```

## 示例
```tsx
import { Steps } from 'antd-mobile';

type OrderStatus = 'created' | 'paid' | 'shipped' | 'done';

// 后端状态 → 步骤索引的唯一映射
const STATUS_INDEX: Record<OrderStatus, number> = {
  created: 0,
  paid: 1,
  shipped: 2,
  done: 3,
};

const STEPS = [
  { title: '提交订单', description: '2026-12-01 10:00' },
  { title: '支付成功', description: '2026-12-01 10:02' },
  { title: '商家发货', description: '2026-12-02 09:30' },
  { title: '确认收货', description: '待收货' },
];

export function OrderSteps({ status }: { status: OrderStatus }) {
  // 用映射表取索引，避免前端推算
  return (
    <Steps current={STATUS_INDEX[status]} direction="vertical">
      {STEPS.map((s) => (
        <Steps.Step key={s.title} title={s.title} description={s.description} />
      ))}
    </Steps>
  );
}
```
