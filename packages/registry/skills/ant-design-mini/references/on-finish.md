---
skill: ant-design-mini
title: 校验结果处理
category: Form 实例方法与校验
names: [校验结果处理]
summary: submit() 校验失败会抛错，用 catch 定位首个错误字段并配合 FormItem 的 help/validateStatus 展示，错误处理不重复弹提示
---

# `校验结果处理`

> Ant Design Mini（ant-design-mini）· 分类：Form 实例方法与校验
> 返回目录：[index.md](../index.md)

## 用途

`Form` 没有"校验通过回调 / 校验失败回调"这类事件属性，校验结果是 `submit()` 这个 Promise 的两个分支：resolve 得到表单值，reject 得到错误集合。本节规定如何消费这两个分支——请求只写在 resolve 分支，reject 分支只做定位与展示，不重复打扰用户。

## 何时使用 / 何时不用

**用**
- 任何需要校验后再提交的表单。
- 需要在失败时滚动到首个错误字段、或把服务端字段错误展示到对应 `Form.Item`。
- 需要统一处理提交中状态（`loading`）与异常提示。

**不用**
- 无校验需求的即时保存（开关、单选）：直接在 `onChange` 里提交。
- 只想读取当前值：用 `getFieldsValue()`，不要为了取值触发一次校验。
- 想在校验前做前置检查：在触发提交的入口处先判断。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `submit()` resolve | 校验通过，值为表单数据 | 请求只用这份值 |
| `submit()` reject | 校验失败，错误含字段名与提示 | 字段结构以安装版本为准，只依赖 `name` 与 `message` |
| `Form.Item.help` | 字段下方的错误/帮助文案 | 展示服务端字段错误用它 |
| `Form.Item.validateStatus` | 字段校验态（成功/失败/校验中） | 与服务端错误一起用 |
| `getFieldValidatorStatus` | 读取字段校验状态 | 用于自定义错误展示区 |
| `Form.Item.message` | 字段级校验提示文案 | 与 `rules` 的 `message` 保持一致 |

## 使用规范

1. 请求只写在 `submit()` 的 resolve 分支：不要在按钮 `onTap` 里绕过校验直接请求，空表单也能提交。
2. reject 分支只做两件事：打日志、定位第一个错误字段（滚动或高亮）；错误提示已由 `FormItem` 就地展示，不要再弹一次 toast。
3. 区分两类失败：校验失败（reject）不提示"网络错误"，请求失败（`my.request` 抛错）才给可行动文案，如"保存失败，请重试"。
4. `submitting` 复位写在 `finally`；提交成功后"重置表单"与"跳转页面"只选一个，两者都做会让用户看不到结果。
5. 服务端字段错误写回 `FormItem.help` 并配 `validateStatus` 展示，不要只弹一句"提交失败"。
6. 错误对象结构两端可能有差异，只依赖字段名与 `message`，不要遍历内部结构；微信端为 beta，错误文案与字段顺序需双端回归。
7. 提交中禁止再次触发校验：用 `submitting` 标志位拦截，`submit()` 自身不拦截重复调用。

## 反例

```js
// 错误：在按钮 onTap 里绕过校验直接发请求，空表单也能提交
onSubmit() { my.request({ url: '/api/save', method: 'POST', data: this.data }); }
```

```js
// 错误：校验失败也弹"网络异常"，用户会去检查网络而不是补字段
catch (err) { my.showToast({ content: '网络异常，请重试', duration: 2000 }); }
```

## 示例

```xml
<!-- pages/apply/index.axml -->
<ant-form rules="{{rules}}" initialValues="{{initialValues}}" ref="formRef">
  <ant-form-item name="name" label="姓名" required message="请输入真实姓名">
    <ant-input placeholder="请输入真实姓名" />
  </ant-form-item>
  <ant-form-item name="idCard" label="身份证号" required
    help="{{idCardHelp}}" validateStatus="{{idCardStatus}}">
    <ant-input type="idcard" maxLength="{{18}}" placeholder="请输入身份证号" />
  </ant-form-item>
  <ant-button type="primary" inline="{{false}}" loading="{{submitting}}" onTap="onSubmit">提交申请</ant-button>
</ant-form>
```

```js
// pages/apply/index.js：resolve 才发请求，reject 只定位与展示
Page({
  data: {
    submitting: false,
    idCardHelp: '',
    idCardStatus: '',            // 取值以安装版本为准，如 'error'
    initialValues: { name: '', idCard: '' },
    rules: {
      name: [{ required: true, message: '请输入真实姓名' }],
      idCard: [
        { required: true, message: '请输入身份证号' },
        { pattern: /^\d{17}[\dXx]$/, message: '身份证号格式不正确' },
      ],
    },
  },

  async onSubmit() {
    if (this.data.submitting) return;

    let values;
    try {
      values = await this.formRef.submit();
    } catch (errors) {
      // 校验失败：错误已在对应 FormItem 下方展示，这里只定位首个错误字段
      this.locateFirstError(errors);
      return;
    }

    this.setData({ submitting: true });
    try {
      await my.request({ url: '/api/apply', method: 'POST', data: values });
      my.showToast({ content: '提交成功', duration: 2000 });
      my.redirectTo({ url: '/pages/result/index?type=apply' });
    } catch (e) {
      // 请求失败才提示网络/服务端问题
      my.showToast({ content: '提交失败，请重试', duration: 2000 });
    } finally {
      this.setData({ submitting: false });
    }
  },

  // 服务端返回字段级错误时，写回对应 FormItem 的 help + validateStatus
  applyServerError(field, message) {
    if (field === 'idCard') {
      this.setData({ idCardHelp: message, idCardStatus: 'error' });
    }
  },

  // 首个错误字段的滚动定位（错误对象结构以安装版本为准，只依赖字段名）
  locateFirstError(errors) {
    const first = Array.isArray(errors) ? errors[0] : errors;
    if (!first) return;
    console.warn('首个校验失败字段', first.name);
    my.pageScrollTo({ scrollTop: 0, duration: 200 });
  },
});
```
