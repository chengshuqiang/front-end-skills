---
skill: ant-design-mini
title: NumberKeyboard
category: 数据录入
names: [NumberKeyboard]
summary: 自定义数字键盘，用于金额与验证码输入，visible 受控且必须提供关闭确认
---

# `NumberKeyboard`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

替代系统键盘的自绘数字键盘：金额输入（带小数点）、验证码（固定位数）、支付密码。可自定义确认键文案，输入过程完全可控，避免系统键盘弹起导致的布局跳动。

## 何时使用 / 何时不用

**用**
- 金额输入需要"数字 + 小数点"的受控键盘。
- 验证码/密码需要固定位数并自动聚焦。
- 需要隐藏系统键盘、保持页面布局稳定的支付场景。

**不用**
- 普通数字录入（数量、手机号）：直接用 `Input` 的 `type="number"`。
- 文字与数字混合输入：系统键盘更合适。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `visible` | 键盘显示，受控 | 必须配 `onClose` |
| `onChange` | 按键回调，参数为按键值 | 在回调里累加/删除字符 |
| `onConfirm` | 确认键回调 | 校验通过才关键盘 |
| `onClose` | 关闭回调 | 收起键与蒙层点击触发 |
| `confirmText` / `custom-class` | 确认键文案 / 业务类名 | 如"确定""支付" |

## 使用规范

1. `usingComponents` 写 `"ant-number-keyboard": "antd-mini/es/NumberKeyboard/index"`，与金额展示区同页声明。
2. `visible` 必须受控并同时提供关闭入口（收起键或蒙层），否则键盘关不掉、页面被锁死。
3. 累加逻辑自己实现：数字拼接、删除键 `slice(0, -1)`，并限制最大长度（金额 8 位、验证码 6 位）。
4. 金额要拦三种非法态：多个小数点、以小数点开头、超过两位小数，一律忽略该次按键而不是报错。
5. 打开键盘前先让可见的 `Input` 失焦，否则系统键盘与自绘键盘同时出现。
6. 校验失败不关闭键盘，就地提示；页面 `onUnload` 前关闭键盘，避免销毁后仍触发回调。

## 反例

```js
// 错误：直接拼接，用户可输入 1.2.3 或 1.234，提交时后端校验失败
onKeyTap(key) { this.setData({ amount: this.data.amount + key }); }
```

## 示例

```xml
<!-- pages/pay/index.axml -->
<view class="amount" onTap="onOpenKeyboard">
  <text>支付金额</text><text class="value">{{amount || '0.00'}}</text>
</view>
<ant-number-keyboard visible="{{kbVisible}}" confirmText="确定"
  onChange="onKeyTap" onConfirm="onConfirm" onClose="onCloseKeyboard" />
```

```js
// pages/pay/index.js：累加 + 删除 + 非法输入拦截
Page({
  data: { amount: '', kbVisible: false },
  onOpenKeyboard() { this.setData({ kbVisible: true }); },
  onKeyTap(key) {
    let next = this.data.amount;
    if (key === 'delete') next = next.slice(0, -1);
    else if (/^\d$/.test(key)) { if (next.length >= 8) return; next = next === '0' ? key : next + key; }
    else if (key === '.') { if (next.includes('.') || next === '') return; next = `${next}.`; }
    else return;
    if (/\.\d{2}/.test(next)) return;             // 小数不超过两位
    this.setData({ amount: next });
  },
  onConfirm() {
    if (!Number(this.data.amount)) return my.showToast({ content: '请输入正确金额', duration: 2000 });
    this.setData({ kbVisible: false });
  },
  onCloseKeyboard() { this.setData({ kbVisible: false }); },
});
```
