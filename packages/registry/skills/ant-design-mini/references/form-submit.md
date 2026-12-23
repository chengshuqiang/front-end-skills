---
skill: ant-design-mini
title: form.submit()
category: Form 实例方法与校验
names: [form.submit()]
summary: 主动触发表单校验并提交，用于自定义按钮或键盘确认，不可与提交按钮并存
---

# `form.submit()`

> Ant Design Mini（ant-design-mini）· 分类：Form 实例方法与校验
> 返回目录：[index.md](../index.md)

## 用途

在非"提交按钮"的入口上主动触发表单校验并走提交流程：键盘"完成"、自定义导航按钮、弹层底部自绘操作栏。它等价于点击一次 `htmlType="submit"` 的按钮，校验通过才进 `onFinish`。

## 何时使用 / 何时不用

**用**
- 提交入口是自定义结构（吸底操作栏、自定义导航栏按钮）。
- 需要在输入框 `onConfirm` 里直接提交（单字段快速提交）。
- 需要在提交前做额外前置判断再决定是否校验。

**不用**
- 页面里已有 `htmlType="submit"` 的按钮：两者并存会一次点击提交两次。
- 想绕过校验直接提交：属数据风险，应先补齐规则。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `form.submit()` | 触发校验 + 提交 | 依赖 `form` 标识定位实例 |
| `onFinish` | 校验通过后的回调 | 请求写在这里 |
| `onFinishFailed` | 校验失败回调 | 用于滚动到首个错误字段 |
| `form` | 表单唯一标识 | 必须与 `Form` 属性一致 |

## 使用规范

1. 一个表单只保留一种提交入口：`htmlType="submit"` 或 `form.submit()`。
2. 调用前加标志位（如 `submitting`）：`form.submit()` 本身不拦截重复触发，连点会重复提交。
3. 在节点渲染完成后再调用（`onLoad` 之后），`onLoad` 里调用时实例可能还未建立。
4. 调用后不要假设一定进 `onFinish`：校验失败会走 `onFinishFailed`，需在那里提示并定位字段。
5. 需要异步前置检查（如实名校验）时先 `await` 再调 `form.submit()`，避免两次弹窗。
6. 弹层内提交成功后先关闭弹层再重置；页面 `onUnload` 后不再调用；返回值在不同版本可能为 Promise，以安装版本为准。

## 反例

```js
// 错误：在 onLoad 里调用，表单节点还没渲染，实例可能不存在
onLoad() { this.formRef.submit(); }
```

## 示例

```xml
<!-- pages/profile/index.axml：唯一提交入口在自定义吸底栏 -->
<ant-form form="{{form}}" rules="{{rules}}" onFinish="onFinish" onFinishFailed="onFinishFailed">
  <ant-form-item name="nickname" label="昵称" required>
    <ant-input onConfirm="onSubmit" placeholder="请输入昵称" />
  </ant-form-item>
  <ant-form-item name="sign" label="签名">
    <ant-textarea maxLength="{{50}}" />
  </ant-form-item>
</ant-form>
<view class="footer-bar">
  <ant-button type="primary" loading="{{submitting}}" onTap="onSubmit">保存</ant-button>
</view>
```

```js
// pages/profile/index.js：单一入口 + 防重复 + 失败定位
import { Toast } from 'antd-mini/es/Toast';

Page({
  data: { form: 'profileForm', submitting: false, rules: { nickname: [{ required: true, message: '请输入昵称' }] } },
  onSubmit() {
    if (this.data.submitting || !this.formRef || !this.formRef.submit) return;   // 防重复 + 能力判断
    this.formRef.submit();                       // 校验通过才进 onFinish
  },
  async onFinish(values) {
    this.setData({ submitting: true });
    try {
      await my.request({ url: '/api/profile', method: 'POST', data: values });
      Toast.show({ content: '已保存', duration: 2000 });
    } finally { this.setData({ submitting: false }); }
  },
  onFinishFailed(err) { console.warn('校验失败', err); },
});
```
