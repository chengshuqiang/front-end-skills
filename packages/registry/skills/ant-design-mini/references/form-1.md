---
skill: ant-design-mini
title: form
category: Form 实例方法与校验
names: [form]
summary: Form 的 form 属性为唯一字符串标识，submit 与校验都靠它定位实例
---

# `form`

> Ant Design Mini（ant-design-mini）· 分类：Form 实例方法与校验
> 返回目录：[index.md](../index.md)

## 用途

`Form` 的 `form` 属性是一个字符串标识，用来把模板里的表单与 JS 中的实例方法关联起来。`form.submit()`、`form.reset()` 以及提交按钮的 `htmlType="submit"` 都靠它定位具体表单实例。

## 何时使用 / 何时不用

**用**
- 页面只有一个表单，需要命令式触发提交或重置。
- 弹层内的表单需要在打开/关闭时重置。
- 需要在键盘确认、自定义按钮上触发表单校验。

**不用**
- 页面只有一个简单提交按钮：直接写 `htmlType="submit"`，不必持有实例引用。
- 没有校验需求的零散输入：用受控 `Input` + 手动校验即可。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `form` | 唯一标识字符串，如 `'addressForm'` | 同页两个表单必须不同 |
| `rules` | 与 `form` 同级声明的校验规则 | 挂载位置以安装版本为准 |
| `onFinish` | 校验通过回调 | 请求只写在这里 |
| `onFinishFailed` | 校验失败回调 | 用于定位首个错误字段 |
| 实例方法 | 由 `form` 标识定位，如 `submit` / `reset` | 方法集合以安装版本为准 |

## 使用规范

1. `form` 的值与页面语义同名（`addressForm`、`invoiceForm`），便于在日志与报错里快速定位。
2. 同页存在两个表单时必须用不同标识：标识重复会让校验与提交串数据，是最难排查的一类问题。
3. 标识写在 `data` 里通过 `{{form}}` 传入，不要写字符串字面量，换标识时只改一处。
4. 标识不要在运行时修改：实例已按旧标识建立，改标识后 `submit()` 找不到实例且不报错。
5. 不同自定义标签名绑定同一标识时只有最后一次声明生效，务必保证唯一。
6. 弹层内表单每次打开用同一标识重建并 `reset()`；升级 `antd-mini` 后回归实例方法名与签名（以安装版本为准）。

## 反例

```xml
<!-- 错误：两个表单用了同一个 form 标识，校验与提交互相串数据 -->
<ant-form form="myForm" rules="{{rulesA}}">...</ant-form>
<ant-form form="myForm" rules="{{rulesB}}">...</ant-form>
```

## 示例

```xml
<!-- pages/invoice/index.axml -->
<ant-form form="{{form}}" rules="{{rules}}" onFinish="onFinish" onFinishFailed="onFinishFailed">
  <ant-form-item name="title" label="发票抬头" required>
    <ant-input placeholder="请输入公司名称" />
  </ant-form-item>
  <ant-form-item name="taxNo" label="税号" required>
    <ant-input maxLength="{{20}}" placeholder="请输入税号" />
  </ant-form-item>
  <ant-button type="primary" htmlType="submit" loading="{{submitting}}">提交</ant-button>
</ant-form>
```

```js
// pages/invoice/index.js：标识写在 data 里，与提交入口保持一致
Page({
  data: {
    form: 'invoiceForm',         // 唯一标识，submit 靠它定位实例
    submitting: false,
    rules: {
      title: [{ required: true, message: '请输入发票抬头' }],
      taxNo: [{ required: true, message: '请输入税号' }],
    },
  },
  onSubmit(values) {
    this.setData({ submitting: true });
    my.request({ url: '/api/invoice', method: 'POST', data: values })
      .finally(() => this.setData({ submitting: false }));
  },
  onFinish(values) { this.onSubmit(values); },
  onFinishFailed(err) { console.warn('校验失败', err); },
});
```
