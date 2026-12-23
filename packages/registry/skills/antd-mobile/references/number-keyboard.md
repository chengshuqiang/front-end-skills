---
skill: antd-mobile
title: NumberKeyboard
category: 数据录入
names: [NumberKeyboard]
summary: 自定义数字键盘，用于金额与验证码输入，visible 受控并由 onInput 拼值
---

# `NumberKeyboard`

> 返回目录：[index.md](../index.md)

## 用途
自带数字键位的自定义键盘，脱离系统输入法，用于金额输入、支付密码、验证码、数量输入。它能定制布局（收起键、确认键、随机键位），也避免系统键盘遮挡与输入法联想泄漏敏感数字。常与只读 `Input`、`PasswordInput` 组合成「点输入框 → 弹自定义键盘」的交互。

## 何时使用 / 何时不用
- 用：金额输入需要固定键盘并带「确认」键的场景。
- 用：验证码、支付密码等对输入法联想敏感的字段。
- 用：需要随机键位提升安全性的金融场景。
- 不用：普通表单数字字段（年龄、数量），直接用 `Input type="number"`，系统键盘更符合习惯。
- 不用：需要输入字母或中文的字段，`NumberKeyboard` 只有数字与少量符号。
- 不用：只需要一个静态数字展示，改用 `Text` 或格式化文本。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `visible` | 是否显示 | 受控，与输入区点击联动 |
| `onInput` | 按键输入回调，参数为按键值 | 需要自行拼接到当前值上 |
| `onDelete` | 删除键回调 | 需要自行截断字符串 |
| `onConfirm` | 确认键回调 | 校验通过后提交，并关闭键盘 |
| `onClose` | 收起键回调 | 必须绑定，否则收起键无效 |
| `customKey` | 自定义键位（如「.」） | 金额场景常用小数点，注意只允许一个小数点；`safeArea` 贴底时开启 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则键盘的按键圆角、按压缩放动画与安全区留白全部失效。
2. `onInput` 只给按键字符，不会自动拼到输入框，必须自己维护字符串（`value + key`），并处理长度上限。
3. 金额输入要限制：最多一个小数点、小数位不超过 2 位、首字符不能是小数点；这些规则要写在拼接逻辑里，而不是事后校验。
4. 键盘与输入框必须联动：点输入区显示键盘、键盘收起时失焦，避免键盘在但输入框已经不在视口内。
5. 键盘贴底会覆盖页面底部内容，打开时给容器加 `padding-bottom` 等于键盘高度，或把输入区滚动到可视区。
6. `onDelete` 要处理空字符串边界，`value.slice(0, -1)` 在空串上是安全的，但不要用 `substring` 越界。
7. 确认键在做异步提交期间要禁用重复点击，可用内部 loading 状态锁。

## 反例
```tsx
// 错误：onInput 不拼接当前值，键盘点了没反应；金额不限制小数位与小数点个数
<NumberKeyboard visible onInput={(k) => setAmount(k)} />
```

## 示例
```tsx
import { NumberKeyboard } from 'antd-mobile';
import { useState } from 'react';

export function AmountInput() {
  const [value, setValue] = useState('');
  const [visible, setVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 金额拼接规则集中在这里：小数点唯一、最多两位小数、整数最多 6 位
  function onInput(key: string) {
    if (submitting) return;
    if (key === '.') {
      if (value.includes('.')) return;
      setValue(value === '' ? '0.' : `${value}.`);
      return;
    }
    const next = value + key;
    const [int, dec] = next.split('.');
    if (int.length > 6) return;
    if (dec !== undefined && dec.length > 2) return;
    setValue(next);
  }

  function onDelete() {
    setValue((v) => v.slice(0, -1));
  }

  async function onConfirm() {
    if (!value || Number(value) <= 0) return;
    setSubmitting(true);
    try {
      await api.pay(value);
    } finally {
      setSubmitting(false);
      setVisible(false);
    }
  }

  return (
    <>
      <div
        onClick={() => setVisible(true)}
        style={{ padding: 16, fontSize: 28, minHeight: 44 }}
      >
        {value ? `¥ ${value}` : <span style={{ color: 'var(--adm-color-weak)' }}>请输入金额</span>}
      </div>

      <NumberKeyboard
        visible={visible}
        confirmText="确认支付"
        customKey="."
        safeArea
        onInput={onInput}
        onDelete={onDelete}
        onConfirm={onConfirm}
        onClose={() => setVisible(false)}
      />
    </>
  );
}
```
