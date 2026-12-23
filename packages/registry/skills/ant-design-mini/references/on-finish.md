---
skill: ant-design-mini
title: onFinish
category: Form 实例方法与校验
names: [onFinish, onFinishFailed]
summary: 校验通过才触发 onFinish 发请求，失败走 onFinishFailed 定位首个错误字段
---

# `onFinish` / `onFinishFailed`

> Ant Design Mini（ant-design-mini）· 分类：Form 实例方法与校验
> 返回目录：[index.md](../index.md)

## 用途

表单提交的两个结果回调：`onFinish` 在校验全部通过后执行，参数是表单值，业务请求只应写在这里；`onFinishFailed` 在校验失败时执行，用于提示并定位首个错误字段。

## 何时使用 / 何时不用

**用**
- 任何需要校验后再提交的表单。
- 需要在失败时滚动到首个错误字段或高亮提示。
- 需要统一处理提交中状态（loading）与异常提示。

**不用**
- 无校验需求的即时保存（开关、单选）：直接在 `onChange` 里提交。
- 想在校验前做前置检查：在触发提交的入口处先判断。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `onFinish` | 校验通过回调，参数为表单值 | 请求只写在这里 |
| `onFinishFailed` | 校验失败回调，参数含错误信息 | 不要在这里发请求 |
| `rules` | 校验规则 | 与字段名一一对应 |
| `htmlType="submit"` | 触发校验的提交按钮 | 与 `form.submit()` 二选一 |

## 使用规范

1. `onFinish` 是唯一发请求的位置：不要在按钮 `onTap` 里绕过它直接提交；回调本身不拦截重复点击，需 `submitting` 标志位或按钮 `loading`。
2. 参数就是表单值，不要再用页面 `data` 里可能过期的副本提交；`onFinishFailed` 只做打印与"提示 + 滚动到首个错误字段"，不发请求。
3. 请求失败要给可行动提示，`submitting` 复位写在 `finally`；提交成功后"重置表单"与"跳转"只选一个；服务端字段错误用 `Form.Item.help` 展示。
4. 错误对象结构两端可能有差异，只依赖 `message` 与字段名，不要遍历内部结构。

## 反例

```js
// 错误：在按钮 onTap 里绕过校验直接发请求，空表单也能提交
onSubmit() { my.request({ url: '/api/save', method: 'POST', data: this.data.form }); }
```

## 示例

```xml
<!-- pages/apply/index.axml -->
<ant-form form="{{form}}" rules="{{rules}}" onFinish="onFinish" onFinishFailed="onFinishFailed">
  <ant-form-item name="name" label="姓名" required>
    <ant-input placeholder="请输入真实姓名" />
  </ant-form-item>
  <ant-form-item name="idCard" label="身份证号" required>
    <ant-input type="idcard" maxLength="{{18}}" placeholder="请输入身份证号" />
  </ant-form-item>
  <ant-button type="primary" htmlType="submit" loading="{{submitting}}">提交申请</ant-button>
</ant-form>
```

```js
// pages/apply/index.js：请求只在 onFinish，失败只做定位
import { Toast } from 'antd-mini/es/Toast';

Page({
  data: {
    form: 'applyForm', submitting: false,
    rules: {
      name: [{ required: true, message: '请输入真实姓名' }],
      idCard: [{ required: true, message: '请输入身份证号' }, { pattern: /^\d{17}[\dXx]$/, message: '身份证号格式不正确' }],
    },
  },
  async onFinish(values) {
    if (this.data.submitting) return;        // 防重复
    this.setData({ submitting: true });
    try {
      await my.request({ url: '/api/apply', method: 'POST', data: values });
      Toast.show({ content: '提交成功', duration: 2000 });
      my.redirectTo({ url: '/pages/result/index?type=apply' });
    } catch (e) { Toast.show({ content: '提交失败，请重试', duration: 2000 }); } finally { this.setData({ submitting: false }); }
  },
  onFinishFailed(err) { console.warn('校验失败', err); },   // 只提示与定位
});
```
