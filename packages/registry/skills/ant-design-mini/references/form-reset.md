---
skill: ant-design-mini
title: reset()
category: Form 实例方法与校验
names: [reset()]
summary: 表单实例方法，把字段恢复到 initialValues 并清空校验状态；关闭弹层或切换分栏时必须同步清理页面草稿
---

# `reset()`

> Ant Design Mini（ant-design-mini）· 分类：Form 实例方法与校验
> 返回目录：[index.md](../index.md)

## 用途

把表单所有字段恢复到初始值（`initialValues`，或被 `setInitialValues` 重设过的初始值），同时清除错误提示与校验状态。典型场景是弹层关闭、切换 tab、提交成功后准备下一次录入——不重置会出现"下次打开还带着上次的内容"。

## 何时使用 / 何时不用

**用**
- 弹层/抽屉关闭时清空内部表单。
- 提交成功后重置，方便连续录入。
- 切换业务类型（个人/企业）后重置不适用的字段。

**不用**
- 用户误操作后想撤销：需要的是草稿快照恢复，不是重置。
- 只想清空单个字段：直接对实例用 `setFieldValue(name, '')`，重置整表体验突兀。
- 只改某些字段的默认值：用 `setInitialValues` 重设初始值，`reset()` 会回到新初始值。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `this.formRef.reset()` | 重置全部字段与校验状态 | 实例来自表单的 `ref` |
| `initialValues` | 重置目标值 | 写在 `ant-form` 的属性上 |
| `setInitialValues(values)` | 重设初始值，影响后续 `reset()` | 异步拉到的数据用它回填 |
| `setFieldValue(name, value)` | 清单个字段 | 比整表重置更轻 |
| `getFieldsValue()` | 读取当前值 | 重置后需要读值时用它 |

## 使用规范

1. 调用前确认页面 `data` 中的同名业务字段一并清理：`reset()` 只处理表单内部值，页面缓存的草稿不会动。
2. 重置与关闭弹层要串行：先 `reset()` 再置 `visible: false`，顺序反了容易在节点销毁后调用实例方法。
3. 重置会清除校验错误提示，但不会清除存在 `data` 里的服务端错误（`help` / `validateStatus`），需一并重置。
4. 初始值来自接口时，先 `setInitialValues(values)` 再 `reset()`，否则 `reset()` 会退回到模板上的旧初始值。
5. 提交成功后连续录入场景，重置后把焦点/滚动恢复到第一个字段，让用户知道可以继续填。
6. 表单在弹层内时每次打开都 `reset()`，不要依赖"上次关闭时已重置"，异常退出路径可能没执行到。
7. 重置属可感知操作，可给一次轻提示（`my.showToast`）避免用户以为数据丢失；方法名与签名以安装版本为准，升级后回归弹层开关行为。

## 反例

```js
// 错误：只重置表单，页面缓存的草稿仍保留，下次打开内容又出现
onClose() { this.formRef.reset(); this.setData({ visible: false }); }
```

```js
// 错误：先关闭弹层再重置，节点已销毁，实例方法调用可能报错
onClose() { this.setData({ visible: false }); this.formRef.reset(); }
```

## 示例

```xml
<!-- pages/address/index.axml -->
<ant-popup visible="{{visible}}" position="bottom" onClose="onClose">
  <ant-form rules="{{rules}}" initialValues="{{initialValues}}" ref="formRef">
    <ant-form-item name="receiver" label="收货人" required message="请输入收货人姓名">
      <ant-input placeholder="请输入收货人姓名" />
    </ant-form-item>
    <ant-button type="primary" inline="{{false}}" onTap="onSubmit">保存</ant-button>
  </ant-form>
</ant-popup>
```

```js
// pages/address/index.js：先重置，再关闭
Page({
  data: {
    visible: false,
    draft: { receiver: '' },
    initialValues: { receiver: '' },
    rules: { receiver: [{ required: true, message: '请输入收货人姓名' }] },
  },

  onOpen() {
    // 打开前先恢复到初始值，避免带出上次输入
    if (this.formRef && typeof this.formRef.reset === 'function') this.formRef.reset();
    this.setData({ visible: true });
  },

  onClose() {
    if (this.formRef && typeof this.formRef.reset === 'function') this.formRef.reset();  // 先重置
    this.setData({ visible: false, draft: { receiver: '' } });                            // 再关闭并清草稿
  },

  async onSubmit() {
    try {
      const values = await this.formRef.submit();
      await my.request({ url: '/api/address', method: 'POST', data: values });
      my.showToast({ content: '已保存', duration: 2000 });
      this.setData({ visible: false });
      this.formRef.reset();                     // 提交成功后再重置，方便连续录入
    } catch (err) {
      // 校验错误已展示在 FormItem 下方
    }
  },
});
```

```json
// pages/address/index.json
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-popup": "antd-mini/es/Popup/index",
    "ant-form": "antd-mini/es/Form/index",
    "ant-form-item": "antd-mini/es/Form/FormItem/index",
    "ant-input": "antd-mini/es/Input/index",
    "ant-button": "antd-mini/es/Button/index"
  }
}
```
