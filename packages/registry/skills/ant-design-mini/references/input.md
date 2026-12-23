---
skill: ant-design-mini
title: Input
category: 数据录入
names: [Input]
summary: 单行输入组件，value 受控配 onChange，按内容类型唤起对应键盘防输错
---

# `Input`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

单行文本录入的基础组件：姓名、手机号、金额、验证码。`value` 受控、`onChange` 回写，`type` 决定唤起哪种键盘，是 `Form.Item` 内部最常用的录入控件。

## 何时使用 / 何时不用

**用**
- 单行文本、数字、密码、身份证号录入。
- 表单里的普通字段（配合 `Form.Item` 的 `name`）。
- 需要键盘"完成"触发下一步（`onConfirm`）。

**不用**
- 多行文本、备注：改用 `Textarea`。
- 只能从固定选项中选择：改用 `Picker` / `Selector`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `value` | 输入值，受控 | 初始用 `''`，不要传 `undefined` |
| `onChange` | 值变化回调，参数为新值 | 只 `setData`，不发请求 |
| `type` | `text` / `number` / `digit` / `idcard` | 取值与键盘类型以安装版本为准 |
| `password` | 布尔，掩码显示 | 与 `type` 同用时的行为以版本为准 |
| `maxLength` | 最大长度 | 手机号 11、验证码 6 必须设 |
| `onConfirm` / `custom-class` | 键盘确认回调 / 业务类名 | 搜索或下一步用它而非 `onBlur` |

## 使用规范

1. `usingComponents` 写 `"ant-input": "antd-mini/es/Input/index"`；在 `Form.Item` 内使用时不要再绑 `value`，由表单托管。
2. `value` 初值必须是 `''` 而不是 `undefined`/`null`：受控组件收到空引用会退化为非受控，出现光标跳到末尾、输入被清空。
3. `onChange` 里只 `setData`，禁止直接请求；需要即时搜索用防抖或 `onConfirm`。
4. 手机号、验证码、金额必须设 `maxLength` 与对应 `type`，否则唤起全键盘还可能输入非法字符。
5. 表单内不要自己再维护一份 `value`，两份状态不同步是"提交值与页面显示不一致"的主因。
6. 输入框在下半屏时注意键盘顶起与遮挡，两端默认行为不同；`digit` 等 `type` 的支持度需双端实测。

## 反例

```xml
<!-- 错误：value 初值未初始化（undefined），输入后光标跳到末尾或内容被清空 -->
<ant-input value="{{phone}}" onChange="onPhoneChange" />
```

```js
// 错误：每次输入都请求，输 11 位手机号触发 11 次请求
onPhoneChange(value) { this.setData({ phone: value }); my.request({ url: '/api/check-phone', data: { phone: value } }); }
```

## 示例

```xml
<!-- pages/bind/index.axml -->
<ant-form rules="{{rules}}" initialValues="{{initialValues}}" ref="formRef">
  <ant-form-item name="phone" label="手机号" required message="请输入手机号">
    <ant-input type="number" maxLength="{{11}}" placeholder="请输入 11 位手机号" onConfirm="onConfirmPhone" />
  </ant-form-item>
  <ant-form-item name="code" label="验证码" required message="请输入验证码">
    <ant-input type="number" maxLength="{{6}}" placeholder="6 位验证码" />
  </ant-form-item>
  <ant-button type="primary" inline="{{false}}" loading="{{submitting}}" onTap="onSubmit">提交</ant-button>
</ant-form>
```

```js
// pages/bind/index.js
Page({
  data: {
    submitting: false,
    initialValues: { phone: '', code: '' },
    rules: {
      phone: [
        { required: true, message: '请输入手机号' },
        { pattern: /^1\d{10}$/, message: '手机号格式不正确' },
      ],
      code: [{ required: true, message: '请输入验证码' }],
    },
  },
  // 键盘"完成"：只做轻量动作（收起键盘、拉取验证码），提交仍走表单校验
  onConfirmPhone() { /* 例如触发发送验证码 */ },
  async onSubmit() {
    if (this.data.submitting) return;
    this.setData({ submitting: true });
    try {
      const values = await this.formRef.submit();
      await my.request({ url: '/api/bind', method: 'POST', data: values });
      my.showToast({ content: '绑定成功', duration: 2000 });
    } catch (err) {
      // 校验错误由 FormItem 就地展示
    } finally {
      this.setData({ submitting: false });
    }
  },
});
```
