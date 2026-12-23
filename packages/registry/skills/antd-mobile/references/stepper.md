---
skill: antd-mobile
title: Stepper
category: 数据录入
names: [Stepper]
summary: 数量加减控件，min 与 max 必须显式设置以约束边界
---

# `Stepper`

> 返回目录：[index.md](../index.md)

## 用途
带加减按钮的数量输入控件，用于购物车数量、商品件数、人数选择。它把边界（`min` / `max`）、步长（`step`）与小数位（`digits`）的处理封装好，避免用两个 `Button` 手写时出现「减到负数」「超过库存」等问题。触控场景下加减按钮的点击热区足够大。

## 何时使用 / 何时不用
- 用：购物车、下单页的商品数量调整。
- 用：预订人数、房间数等小范围整数选择。
- 用：需要限制最小 1、最大不超过库存的数量字段。
- 不用：数量范围很大（1~999），改用 `Input type="number"` 或 `Picker`。
- 不用：金额输入（需要小数与格式控制），改用 `NumberKeyboard` + 展示区。
- 不用：只有两个状态的开关，改用 `Switch`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` / `defaultValue` | 当前数量 | 受控时配 `onChange` |
| `onChange` | 数量变化回调 | 参数为数字，边界内才触发 |
| `min` / `max` | 最小 / 最大值 | 必须显式设置，默认值以安装版本为准 |
| `step` | 每次增减的步长 | 默认 1；批量购买场景可设 5 / 10 |
| `digits` | 小数位数 | 需要小数时设置，整数场景保持 0 |
| `disabled` | 禁用 | 库存为 0 时禁用并给文案说明 |
| `onFocus` / `onBlur` | 内部输入框焦点 | 手动输入超界时会在失焦时校正 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则加减按钮的尺寸、禁用态与输入框宽度异常。
2. `min` 与 `max` 必须显式设置：不设 `min` 用户能减到 0 甚至负数，不设 `max` 能下单超过库存。
3. `max` 要与实时库存一致，库存变化后同步更新 `max`，并在达到上限时提示「库存仅剩 n 件」。
4. 数量变化若触发价格重算或接口请求，必须防抖，连续点击加减会产生大量请求。
5. `digits` 与 `step` 要匹配：`step=0.1` 时 `digits` 至少为 1，否则步进结果会被取整。
6. 输入框手工输入超界值时，组件在失焦后校正；若业务依赖实时值，需要在 `onChange` 里再校验一次。
7. 在 `List.Item` 的 `extra` 里使用时注意宽度：`Stepper` 有最小宽度，长标题会被压缩换行。
8. 达上限时禁用加号而不是仅提示，视觉上要让用户看到「不能再加」。

## 反例
```tsx
// 错误：不设 min/max，用户能减到 0 或超过库存；数量变化直接发请求无防抖
<Stepper value={count} onChange={(v) => { setCount(v); api.updateCart(v); }} />
```

## 示例
```tsx
import { List, Stepper, Toast } from 'antd-mobile';
import { useRef, useState } from 'react';

export function CartItem({ name, price, stock }: { name: string; price: string; stock: number }) {
  const [count, setCount] = useState(1);
  const timer = useRef<number>();

  return (
    <List.Item
      description={`单价 ${price}`}
      extra={
        <Stepper
          min={1}                  // 不能减到 0
          max={stock}              // 不能超过库存
          value={count}
          onChange={(val) => {
            setCount(val);
            // 防抖后再同步到服务端，避免连点产生大量请求
            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => {
              void api.updateCart({ count: val });
            }, 400);
          }}
        />
      }
    >
      {name}
      {stock <= 5 && (
        <span style={{ color: 'var(--adm-color-danger)', marginLeft: 8, fontSize: 12 }}>
          仅剩 {stock} 件
        </span>
      )}
    </List.Item>
  );
}
```
