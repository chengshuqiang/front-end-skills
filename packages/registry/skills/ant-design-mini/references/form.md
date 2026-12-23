---
skill: ant-design-mini
title: Form
category: 数据录入
names: [Form, Form.Item]
summary: 表单容器与字段项，form 唯一标识加 rules 校验，请求只写在 onFinish 里
---

# `Form` / `Form.Item`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

把多个录入控件组织成可校验、可提交的数据：`Form` 提供唯一标识 `form`、校验规则 `rules`、提交回调 `onFinish`；`Form.Item` 负责字段绑定 `name`、标签 `label`、必填标记与错误提示位。

## 何时使用 / 何时不用

**用**
- 需要校验后再提交的业务表单（地址、开票、实名）。
- 字段较多、需要统一错误提示位置与滚动定位。
- 弹层内提交、要求打开/关闭时统一重置的表单。

**不用**
- 单个输入框即时生效（搜索）：改用 `SearchBar` 或受控 `Input`。
- 只有 1~2 个字段的轻量弹窗：受控 `Input` + 手动校验成本更低。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `form` | 表单唯一标识字符串 | 同页两个表单必须不同 |
| `rules` | 校验规则（按字段名映射） | 挂载位置以安装版本为准 |
| `onFinish` | 校验通过回调，参数为表单值 | 只在这里发请求 |
| `onFinishFailed` | 校验失败回调 | 打日志并定位首个错误字段 |
| `Form.Item.name` | 字段名 | 必须与提交数据结构一致 |
| `Form.Item.label` / `required` | 标题 / 必填星号 | 与 `rules` 的 `required` 保持一致 |

## 使用规范

1. `usingComponents` 需同时声明 `"ant-form": "antd-mini/es/Form/index"` 与 `"ant-form-item": "antd-mini/es/Form/FormItem/index"`，层级不同容易写错。
2. `form` 标识必须唯一且与提交入口一致：`htmlType="submit"` 或 `form.submit()` 依赖它定位实例，写错时校验静默不执行。
3. 提交入口只保留一种，两者并存会提交两次。
4. 请求放 `onFinish`，`onFinishFailed` 只做定位与提示（滚动到首个错误字段），不发请求。
5. `Form.Item` 的 `name` 与后端字段同名，省掉映射层；弹层表单每次打开 `form.reset()` 并清理页面草稿；服务端字段错误用 `Form.Item.help` 展示而非只弹 `Toast`。

## 反例

```xml
<!-- 错误：提交按钮不在表单内，htmlType="submit" 找不到实例，校验不触发 -->
<ant-form form="addressForm" rules="{{rules}}">
  <ant-form-item name="name" label="收货人"><ant-input /></ant-form-item>
</ant-form>
<ant-button type="primary" htmlType="submit">保存</ant-button>
```

## 示例

```xml
<!-- pages/address/index.axml -->
<ant-form form="{{form}}" rules="{{rules}}" onFinish="onFinish" onFinishFailed="onFinishFailed">
  <ant-form-item name="receiver" label="收货人" required>
    <ant-input placeholder="请输入收货人姓名" />
  </ant-form-item>
  <ant-form-item name="phone" label="手机号" required>
    <ant-input type="number" maxLength="{{11}}" placeholder="请输入手机号" />
  </ant-form-item>
  <ant-button type="primary" size="large" htmlType="submit" loading="{{submitting}}">保存</ant-button>
</ant-form>
```

```js
// pages/address/index.js
Page({
  data: {
    form: 'addressForm', submitting: false,
    rules: {
      receiver: [{ required: true, message: '请输入收货人姓名' }],
      phone: [{ required: true, message: '请输入手机号' }, { pattern: /^1\d{10}$/, message: '手机号格式不正确' }],
    },
  },
  async onFinish(values) {
    this.setData({ submitting: true });
    try { await my.request({ url: '/api/address', method: 'POST', data: values }); }
    finally { this.setData({ submitting: false }); }
  },
  onFinishFailed(error) { console.warn('校验失败', error); },
});
```
