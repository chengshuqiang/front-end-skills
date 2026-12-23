---
skill: ant-design-mini
title: Form
category: 数据录入
names: [Form, Form.Item]
summary: 表单容器与字段项，Form 上声明 rules 与 initialValues，通过组件 ref 调实例 submit() 提交，没有表单标识字符串
---

# `Form` / `Form.Item`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

把多个录入控件组织成可校验、可提交的数据：`Form` 提供校验规则 `rules`、初始值 `initialValues`、自定义提示 `validateMessages`；`Form.Item` 负责字段绑定 `name`、标签 `label`、必填标记 `required` 与错误提示位 `help`。提交与取值通过组件 `ref` 拿到的实例方法完成。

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
| `rules` | 校验规则（按字段名映射） | key 必须与 `Form.Item` 的 `name` 一致 |
| `initialValues` | 表单初始值对象 | 初始值交给表单，页面不要再维护一份副本 |
| `validateMessages` | 覆盖内置校验提示文案 | 需要统一文案时用，字段级 `message` 优先 |
| `ref` | 组件引用，用来拿实例 | `this.formRef`（或 `this.$refs.formRef`，以目标端为准） |
| `Form.Item.name` | 字段名 | 必须与提交数据结构一致 |
| `Form.Item.label` / `required` | 标题 / 必填星号 | 与 `rules` 的 `required` 保持一致 |
| `Form.Item.message` / `help` / `validateStatus` | 提示文案 / 帮助文案 / 校验态 | 服务端字段错误用 `help` 展示 |
| `Form.Item.dependencies` / `position` / `requiredMark` | 关联字段 / 提示位置 / 必填标记 | 取值与支持度以安装版本为准 |

## 使用规范

1. `usingComponents` 需同时声明 `"ant-form": "antd-mini/es/Form/index"` 与 `"ant-form-item": "antd-mini/es/Form/FormItem/index"`，层级不同容易写错。
2. 表单没有「标识字符串」属性：不要写 `form="addressForm"`。实例通过组件 `ref` 获取（`this.formRef` / `this.$refs`），`submit()`、`reset()` 等实例方法都从它调用。
3. 提交入口只保留一种：表单内 `form-type="submit"` 的 `ant-button`，或 `onTap` 里 `await this.formRef.submit()`。两者并存会触发两次校验与提交。
4. 请求写在拿到 `submit()` 结果之后：`submit()` 返回 Promise，校验失败会抛错，所以 `try/catch` 内先 `await` 再发请求，不要在校验前读 `data` 里的副本提交。
5. `Form.Item` 的 `name` 与后端字段同名，省掉映射层；弹层表单每次打开调 `reset()` 并清理页面草稿；服务端字段错误用 `Form.Item.help` 展示而非只弹提示。
6. 版本差异：`validateMessages`、`requiredMark` 等属性的支持度随版本变化，升级后按安装版本文档回归；微信端为 beta，事件写法为微信语法，需双端验证。

## 反例

```xml
<!-- 错误：写了不存在的 form 标识字符串；提交按钮也需要 form-type="submit" 才接入表单 -->
<ant-form form="addressForm" rules="{{rules}}">
  <ant-form-item name="name" label="收货人"><ant-input /></ant-form-item>
  <ant-button type="primary">保存</ant-button>
</ant-form>
```

```js
// 错误：校验前直接拿页面 data 提交，空表单也能发请求
onSubmit() { my.request({ url: '/api/address', method: 'POST', data: this.data }); }
```

## 示例

```xml
<!-- pages/address/index.axml -->
<ant-form rules="{{rules}}" initialValues="{{initialValues}}" validateMessages="{{validateMessages}}" ref="formRef">
  <ant-form-item name="receiver" label="收货人" required message="请输入收货人姓名">
    <ant-input placeholder="请输入收货人姓名" />
  </ant-form-item>
  <ant-form-item name="phone" label="手机号" required>
    <ant-input type="number" maxLength="{{11}}" placeholder="请输入手机号" />
  </ant-form-item>
  <ant-button type="primary" inline="{{false}}" loading="{{submitting}}" onTap="onSubmit">保存</ant-button>
</ant-form>
```

```js
// pages/address/index.js：实例 submit() 返回 Promise，校验失败抛错
Page({
  data: {
    submitting: false,
    initialValues: { receiver: '', phone: '' },
    validateMessages: { required: '请填写该项' },        // 对象结构与占位符写法以安装版本为准
    rules: {
      receiver: [{ required: true, message: '请输入收货人姓名' }],
      phone: [
        { required: true, message: '请输入手机号' },
        { pattern: /^1\d{10}$/, message: '手机号格式不正确' },
      ],
    },
  },
  async onSubmit() {
    if (this.data.submitting) return;
    this.setData({ submitting: true });
    try {
      const values = await this.formRef.submit();
      await my.request({ url: '/api/address', method: 'POST', data: values });
      my.showToast({ content: '已保存', duration: 2000 });
    } catch (err) {
      // 校验错误由 FormItem 就地展示；请求失败给出可行动提示
      my.showToast({ content: '保存失败，请检查后重试', duration: 2000 });
    } finally {
      this.setData({ submitting: false });
    }
  },
});
```

```json
// pages/address/index.json
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-form": "antd-mini/es/Form/index",
    "ant-form-item": "antd-mini/es/Form/FormItem/index",
    "ant-input": "antd-mini/es/Input/index",
    "ant-button": "antd-mini/es/Button/index"
  }
}
```
