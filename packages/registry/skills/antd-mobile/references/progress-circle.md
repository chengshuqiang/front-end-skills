---
skill: antd-mobile
title: ProgressCircle
category: 数据展示
names: [ProgressCircle]
summary: 环形进度展示单指标完成度，中心可放数值或自定义文案
---

# `ProgressCircle`

> 返回目录：[index.md](../index.md)

## 用途
用环形进度展示单一指标：信用分、任务完成度、健康指数、等级成长值。环形相比线性条更聚焦，适合一屏只有一个核心指标的场景。中心区域通过 `children` 放数值或说明，视觉上形成一个「仪表盘」。常与卡片组合作为数据看板入口。

## 何时使用 / 何时不用
- 用：个人中心的核心指标（信用分、完成度）。
- 用：单任务进度展示，需要视觉聚焦。
- 用：环形带中心数值的看板卡片。
- 不用：多个指标并列展示，用 `ProgressBar` 列表更利于比较。
- 不用：上传下载等连续过程，线性条更符合心理预期。
- 不用：环形尺寸小于 64px 还塞文案，中心文字会挤成两行。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `percent` | 进度值 | 传 0~100，业务侧需 clamp |
| `strokeWidth` | 环宽 | 数值越大环越粗，小尺寸下不要超过半径的 1/4 |
| `strokeColor` | 环颜色 | 按语义取主色 / 成功 / 危险色 |
| `children` | 环中心内容 | 放数值与单位，字号要与环直径成比例 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则环形 SVG 的尺寸与轨道色变量不生效，环会显示不全。
2. `percent` 需 clamp 到 0~100，接口返回越界值会让环溢出或反向绘制。
3. 环直径小于 64px 时中心不要放超过 4 个字符，且字号降到 12px 以内；否则文字挤压环体。
4. 中心内容不要放可点击元素（按钮、链接），环形内部区域点击会被缩放/拖动手势干扰。
5. 轨道颜色与填充色对比度要够，浅色轨道 + 主色填充是标准搭配，纯色填充在暗色背景下不可读。
6. 数值变化要有过渡动画（组件内置），但不要做虚假增长动画，指标必须来自接口。
7. 一个页面最多两个环形进度，多了会分散注意力，其余指标改用 `ProgressBar` 或数值文本。

## 反例
```tsx
// 错误：直径 48 却放长文案 + 未 clamp，文字溢出、环体被遮挡
<ProgressCircle percent={score} style={{ '--size': '48px' }}>
  <span>信用极好 780 分</span>
</ProgressCircle>
```

## 示例
```tsx
import { Card, ProgressCircle, Space } from 'antd-mobile';

export function CreditCard({ score }: { score: number }) {
  // clamp，避免接口异常值导致环溢出
  const percent = Math.min(100, Math.max(0, score / 10));

  return (
    <Card title="我的信用">
      <Space align="center" block justify="center">
        <ProgressCircle percent={percent} strokeWidth={6} strokeColor="var(--adm-color-primary)">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.2 }}>{score}</div>
            <div style={{ fontSize: 11, color: 'var(--adm-color-weak)' }}>信用分</div>
          </div>
        </ProgressCircle>
      </Space>
    </Card>
  );
}
```
