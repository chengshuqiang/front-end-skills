---
skill: ant-design-mini
title: 表单实例引用
category: Form 实例方法与校验
names: [表单实例引用]
summary: Form 实例通过组件 ref 获取（this.formRef / this.$refs），submit/reset/取值设值都从实例调用，没有表单标识字符串
---

# `表单实例引用`

> Ant Design Mini（ant-design-mini）· 分类：Form 实例方法与校验
> 返回目录：[index.md](../index.md)

## 用途

`Form` 的能力分两半：声明式的 `rules` / `initialValues` 写在模板属性上，命令式能力（提交、重置、取值、设值、更新规则）通过**组件实例**调用。实例的唯一获取方式是给 `ant-form` 加 `ref`，在 JS 里用 `this.formRef`（或 `this.$refs.formRef`，以目标端与安装版本为准）访问它；`antd-mini` 没有「表单标识字符串」属性，也没有靠标识查找实例的入口。

## 何时使用 / 何时不用

**用**
- 需要在不点提交按钮时触发表单行为（键盘确认、自定义吸底操作栏）。
- 需要在弹层关闭后重置、在跨组件场景里读写表单值。
- 需要提交前动态改规则（`updateRules`）或写入草稿（`setFieldsValue`）。
- 升级依赖后需要确认实例方法是否仍然可用。

**不用**
- 只有 `rules` 与 `initialValues` 就能满足的表单：不需要取实例，省掉一层引用。
- 想用实例方法直接改业务 `data` 当状态源：值与展示会不一致，页面仍以 `submit()` / `getFieldsValue()` 的返回为准。
- 没有把握方法名存在时：先用声明式方案（`form-type="submit"`），不要赌 API。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `ref` | 模板属性，如 `ref="formRef"` | 同一页面多个表单要给不同 ref 名 |
| `this.formRef` | 页面/组件内的实例引用 | 部分端写作 `this.$refs.formRef` |
| `submit()` | 触发校验并提交，返回 Promise | 校验失败抛错，值在校验通过后返回 |
| `reset()` | 重置字段与校验状态 | 见 [form-reset.md](form-reset.md) |
| `getFieldValue` / `getFieldsValue` | 取单字段 / 全表值 | 用于草稿保存、条件渲染 |
| `setFieldValue` / `setFieldsValue` | 写单字段 / 批量写值 | 写入后页面展示字段同源，不要再存副本 |
| `setInitialValues` | 重设初始值（影响后续 `reset()`） | 异步拉到的初始值用它回填 |
| `updateRules` | 运行时更新校验规则 | 规则随业务类型变化时用 |
| `onValueChange` / `onValuesChange` | 值变化回调（命名以安装版本为准） | 用于联动字段，不要在回调里发请求 |
| `getFieldValidatorStatus` | 读取字段校验状态 | 用于自定义错误展示 |

## 使用规范

1. `ref` 名与业务语义同名（`formRef`、`invoiceFormRef`），同一页面两个表单必须用不同 ref 名，否则拿到的是同一个实例。
2. 不要写 `form="xxx"` 这类标识字符串：`antd-mini` 的 `Form` 没有该属性，写了也不生效，还会让人误以为实例需要靠它定位。
3. 取实例的时机在页面渲染之后（`onReady` 之后或用户交互回调里）；`onLoad` 里节点还没渲染，实例可能不存在。
4. 调用点统一做能力判断：`if (this.formRef && typeof this.formRef.submit === 'function')`，缺失时降级为表单内 `form-type="submit"` 的按钮。
5. 实例引用只在页面/组件内有效，不要存到全局变量或跨页传递；页面 `onUnload` 后不再调用任何实例方法。
6. 用实例方法改值后，页面展示字段要取自实例（`getFieldsValue()`）而不是另存一份 `data`，避免"表单里改了、页面上没变"。
7. 方法清单随版本演进（`setInitialValues`、`updateRules`、`getFieldValidatorStatus` 等），升级后按安装版本源码或文档回归，名称不符时不要凭记忆写。

## 反例

```xml
<!-- 错误：用标识字符串代替 ref，实例取不到，后续方法全部无法调用 -->
<ant-form form="invoiceForm" rules="{{rules}}">...</ant-form>
```

```js
// 错误：onLoad 里就取实例，此时表单节点尚未渲染
onLoad() { this.formRef.reset(); }
```

## 示例

```xml
<!-- pages/invoice/index.axml -->
<ant-form rules="{{rules}}" initialValues="{{initialValues}}" ref="formRef">
  <ant-form-item name="title" label="发票抬头" required message="请输入发票抬头">
    <ant-input placeholder="请输入公司名称" />
  </ant-form-item>
  <ant-form-item name="taxNo" label="税号" required message="请输入税号">
    <ant-input maxLength="{{20}}" placeholder="请输入税号" />
  </ant-form-item>
  <ant-button type="primary" inline="{{false}}" loading="{{submitting}}" onTap="onSubmit">提交</ant-button>
</ant-form>
```

```js
// pages/invoice/index.js：ref 取实例 + 能力判断 + 取值回填
Page({
  data: {
    submitting: false,
    initialValues: { title: '', taxNo: '' },
    rules: {
      title: [{ required: true, message: '请输入发票抬头' }],
      taxNo: [{ required: true, message: '请输入税号' }],
    },
  },

  onReady() {
    // 异步拉到的草稿用实例方法回填，reset() 也会回到这份初始值
    my.request({ url: '/api/invoice/draft' }).then((res) => {
      if (!this.formRef || !this.formRef.setInitialValues) return;
      this.formRef.setInitialValues(res.data);
      this.formRef.reset();
    });
  },

  async onSubmit() {
    if (this.data.submitting) return;
    this.setData({ submitting: true });
    try {
      const values = await this.formRef.submit();
      await my.request({ url: '/api/invoice', method: 'POST', data: values });
      my.showToast({ content: '已提交', duration: 2000 });
    } catch (err) {
      my.showToast({ content: '提交失败，请检查后重试', duration: 2000 });
    } finally {
      this.setData({ submitting: false });
    }
  },
});
```
