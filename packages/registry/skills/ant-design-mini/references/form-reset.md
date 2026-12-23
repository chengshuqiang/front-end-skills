---
skill: ant-design-mini
title: form.reset()
category: Form 实例方法与校验
names: [form.reset()]
summary: 重置表单字段与校验状态，关闭弹层或切换分栏时必须同步清理页面草稿
---

# `form.reset()`

> Ant Design Mini（ant-design-mini）· 分类：Form 实例方法与校验
> 返回目录：[index.md](../index.md)

## 用途

把表单所有字段恢复到初始值，同时清除错误提示与校验状态。典型场景是弹层关闭、切换 tab、提交成功后准备下一次录入——不重置会出现"下次打开还带着上次的内容"。

## 何时使用 / 何时不用

**用**
- 弹层/抽屉关闭时清空内部表单。
- 提交成功后重置，方便连续录入。
- 切换业务类型（个人/企业）后重置不适用的字段。

**不用**
- 用户误操作后想撤销：需要的是草稿快照恢复，不是重置。
- 只想清空单个字段：直接 `setData` 该字段，重置整表体验突兀。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `form.reset()` | 重置全部字段与校验 | 通过 `form` 标识定位实例 |
| `form` | 表单唯一标识 | 与 `Form` 的 `form` 属性一致 |
| `initialValues` | 重置目标值（版本支持度不同） | 不支持时重置为初始 `data` |

## 使用规范

1. 调用前确认页面 `data` 中的同名业务字段一并清理：`reset()` 只处理表单内部值，页面缓存的草稿不会动。
2. 重置与关闭弹层要串行：先 `reset()` 再置 `visible: false`，顺序反了容易在节点销毁后调用实例方法。
3. 重置会清除校验错误提示，但不会清除存在 `data` 里的服务端错误，需一并重置。
4. 提交成功后连续录入场景，重置后把焦点/滚动恢复到第一个字段，让用户知道可以继续填。
5. 表单在弹层内时每次打开都 `reset()`，不要依赖"上次关闭时已重置"，异常退出路径可能没执行到。
6. 重置属可感知操作，给一次 `Toast` 提示避免用户以为数据丢失；方法名与签名以安装版本为准，升级后回归弹层开关行为。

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
  <ant-form form="{{form}}" rules="{{rules}}" onFinish="onFinish">
    <ant-form-item name="receiver" label="收货人" required>
      <ant-input value="{{draft.receiver}}" onChange="onDraftChange" data-field="receiver" />
    </ant-form-item>
    <ant-button type="primary" htmlType="submit">保存</ant-button>
  </ant-form>
</ant-popup>
```

```js
// pages/address/index.js：先重置，再关闭
Page({
  data: { visible: false, form: 'addressForm', draft: { receiver: '' }, rules: {} },
  onOpen() {
    if (this.formRef && this.formRef.reset) this.formRef.reset();
    this.setData({ visible: true, draft: { receiver: '' } });
  },
  onDraftChange(e) {
    this.setData({ [`draft.${e.currentTarget.dataset.field}`]: e.detail.value });
  },
  onClose() {
    if (this.formRef && this.formRef.reset) this.formRef.reset();  // 先重置
    this.setData({ visible: false, draft: { receiver: '' } });     // 再关闭并清草稿
  },
});
```
