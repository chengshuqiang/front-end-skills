---
skill: ant-design-mini
title: rules
category: Form 实例方法与校验
names: [rules]
summary: 声明式校验规则，按字段名配置必填与格式，规则 key 必须与 Form.Item 的 name 一致
---

# `rules`

> Ant Design Mini（ant-design-mini）· 分类：Form 实例方法与校验
> 返回目录：[index.md](../index.md)

## 用途

用数据描述字段的校验约束：必填、格式（手机号/身份证）、长度区间、自定义校验函数。规则与 `Form.Item` 的 `name` 对应，提交时由表单统一执行，失败信息展示在字段下方。

## 何时使用 / 何时不用

**用**
- 需要"提交前拦截非法输入"的表单。
- 需要统一错误文案格式（"请输入手机号""手机号格式不正确"）。
- 需要正则或异步自定义校验（重名检测、邀请码有效性）。

**不用**
- 即时输入校验（实时提示可用性）：在 `onChange` 里做轻量判断。
- 依赖服务端业务规则的复杂校验：交给后端，前端只做基础格式。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `required` | 是否必填 | 与 `Form.Item` 的 `required` 星号一致 |
| `message` | 校验失败文案 | 一字段一文案，避免统一"输入有误" |
| `pattern` | 正则校验 | 简单格式用它，复杂逻辑用自定义函数 |
| `validator` | 自定义校验函数（版本支持度不同） | 返回 Promise/布尔，以安装版本为准 |
| 字段名 | 规则对象的 key | 必须与 `Form.Item` 的 `name` 完全一致 |

## 使用规范

1. 规则的 key 必须与 `Form.Item` 的 `name` 完全一致（含大小写），写错时校验静默不生效，只表现为"能提交空值"。
2. `Form.Item required` 有星号但规则里没 `required`，用户会觉得校验失灵，二者要同步。
3. `pattern` 只放简单格式（手机号、邮编）；身份证/银行卡带校验位的用自定义函数。
4. 每条规则都要有独立 `message`，不要复用"输入有误"，用户不知道错在哪。
5. 规则在 `onLoad` 里算好放进 `data`，不要在模板里现算对象；挂载位置（`Form` 级或 `Form.Item` 级）随版本不同，混用时只有一处生效。
6. 异步校验要防抖并处理竞态，不要在校验函数里 `setData`；服务端字段错误用 `Form.Item.help` 展示，不要塞进 `rules`。

## 反例

```js
// 错误：规则 key 与 Form.Item 的 name 不一致（receive vs receiver），校验不生效
this.setData({ rules: { receive: [{ required: true, message: '请输入收货人' }] } });
```

## 示例

```xml
<!-- pages/apply/index.axml -->
<ant-form form="{{form}}" rules="{{rules}}" onFinish="onFinish">
  <ant-form-item name="phone" label="手机号" required>
    <ant-input type="number" maxLength="{{11}}" placeholder="请输入手机号" />
  </ant-form-item>
  <ant-form-item name="code" label="邀请码" required>
    <ant-input maxLength="{{6}}" placeholder="6 位邀请码" />
  </ant-form-item>
  <ant-button type="primary" htmlType="submit">提交</ant-button>
</ant-form>
```

```js
// pages/apply/index.js：规则 key 与 name 严格对应
Page({
  data: {
    form: 'applyForm',
    rules: {
      phone: [
        { required: true, message: '请输入手机号' },
        { pattern: /^1\d{10}$/, message: '手机号格式不正确' },
      ],
      code: [
        { required: true, message: '请输入邀请码' },
        { pattern: /^[A-Z0-9]{6}$/, message: '邀请码为 6 位大写字母或数字' },
      ],
    },
  },
  onFinish(values) { my.request({ url: '/api/apply', method: 'POST', data: values }); },
});
```
