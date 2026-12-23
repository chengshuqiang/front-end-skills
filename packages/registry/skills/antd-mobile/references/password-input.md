---
skill: antd-mobile
title: PasswordInput
category: 数据录入
names: [PasswordInput]
summary: 分格密码与验证码输入，按 length 固定位数并在输满时回调
---

# `PasswordInput`

> 返回目录：[index.md](../index.md)

## 用途
把输入内容展示为分格圆点（或以明文显示验证码），用于支付密码、提现密码、短信验证码。它用固定的 `length` 明确告诉用户「要输几位」，并在输满时给出完成反馈，通常配合自动提交。相比普通 `Input type="password"`，分格样式更符合移动端支付场景的心智。

## 何时使用 / 何时不用
- 用：6 位支付密码、4~6 位短信验证码。
- 用：需要明确位数的安全输入（提现、解绑）。
- 用：需要自动聚焦并在输满后立即提交的场景。
- 不用：普通登录密码（含字母符号），改用 `Input type="password"`。
- 不用：需要显示 / 隐藏密码切换的长密码，改用 `Input` 加自定义眼睛图标。
- 不用：金额、数量等非密码输入，改用 `Input` 或 `NumberKeyboard`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `length` | 位数 | 常用 6；支付密码与验证码要按业务实际位数 |
| `value` / `onChange` | 受控值与变化回调 | 值应为字符串，长度不超过 `length` |
| `onFocus` / `onBlur` | 焦点事件 | 用于唤起数字键盘或自定义键盘 |
| `onEnter` | 输满后的回调（以安装版本为准） | 在这里触发提交，注意防重复 |
| 容器样式 | 格子宽高与间距 | 用 `style` 控制宽度，保持格子等宽 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则分格边框与圆点样式不生效，会显示成一个普通输入框。
2. 支付密码严禁写入全局状态、日志或埋点，输入完成后尽快用完并清空组件状态。
3. 输满自动提交必须防抖并加锁：用户可能因网络慢重复输入，重复提交会触发多次支付请求或账户锁定。
4. 密码错误要给明确提示并清空已输入（`setValue('')`），同时保留焦点方便重新输入。
5. 唤起键盘要与组件联动：聚焦时把输入框滚动到可视区，键盘弹起后分格不能被遮挡。
6. 验证码类输入可以显示明文（业务允许时），支付密码必须掩码，二者不要共用同一套展示。
7. 不要给密码字段做本地存储「记住密码」，移动端支付密码通常由安全键盘接管。
8. 提交失败（网络异常）时要恢复可输入状态，不要把组件锁死在 loading 中。

## 反例
```tsx
// 错误：输满即提交但没防重复；错误后不清空，用户不知道要重新输入
<PasswordInput length={6} value={pwd} onChange={setPwd} />
```

## 示例
```tsx
import { PasswordInput, Toast } from 'antd-mobile';
import { useRef, useState } from 'react';

export function PayPassword({ onSubmit }: { onSubmit: (pwd: string) => Promise<boolean> }) {
  const [value, setValue] = useState('');
  const submitting = useRef(false);   // 防重复提交锁

  async function handleChange(next: string) {
    setValue(next);
    if (next.length < 6 || submitting.current) return;   // 未输满或正在提交

    submitting.current = true;
    try {
      const ok = await onSubmit(next);
      if (!ok) {
        Toast.show({ content: '密码错误，请重新输入', duration: 2000 });
        setValue('');   // 错误后清空，等待重新输入
      }
    } finally {
      submitting.current = false;
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 12, fontSize: 13, color: 'var(--adm-color-weak)' }}>
        请输入 6 位支付密码
      </div>
      {/* 分格宽度用 style 控制，length 与业务位数一致 */}
      <PasswordInput
        length={6}
        value={value}
        onChange={handleChange}
        onFocus={() => window.scrollTo({ top: 0 })}
      />
    </div>
  );
}
```
