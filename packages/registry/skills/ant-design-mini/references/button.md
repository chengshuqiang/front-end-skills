---
skill: ant-design-mini
title: Button
category: 通用
names: [Button]
summary: 按钮主次层级、唯一提交入口与 loading 防重复提交的写法规范
---

# `Button`

> Ant Design Mini（ant-design-mini）· 分类：通用
> 返回目录：[index.md](../index.md)

## 用途

小程序里所有可点击操作入口的统一样式：表单提交、弹层确认、行内操作、底部固定主按钮。用 `type`、`size`、`danger`、`loading` 表达重要级与当前状态，替代 `view` 自造的点击块。

## 何时使用 / 何时不用

**用**
- 表单提交、弹层确认这类唯一主操作，用 `type="primary"`。
- 同组次要操作（取消、稍后再说），用 `type="default"` 或 `ghost`。
- 删除、解绑等不可恢复操作，在 primary 基础上叠 `danger`。

**不用**
- 纯文字跳转入口：改用 `view` + 文本，或 `List` 的 `arrow`。
- 状态展示（已支付、已关闭）：改用 `Tag`，不要用 disabled 按钮伪装。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `type` | `primary` / `default` / `ghost` / `text` | 一屏只放一个 primary |
| `size` | `large` / `medium` / `small` / `x-small` | 底部固定主按钮用 `large` |
| `danger` | 布尔，危险色 | 与 `type` 叠加，不是独立 type 值 |
| `loading` | 布尔，加载态并拦截点击 | 请求前 true，`finally` 中复位 |
| `htmlType` | `button` / `submit` / `reset` | 表单提交写 `submit` |
| `onTap` / `custom-class` | 点击回调 / 业务类名 | 与 `htmlType` 二选一；类名需 `apply-shared` |

## 使用规范

1. `usingComponents` 写 `"ant-button": "antd-mini/es/Button/index"`；JS 命令式能力按 `antd-mini/es/Button` 导入，禁止整包引入。
2. 表单页提交按钮写 `htmlType="submit"`，请求交给 `Form` 的 `onFinish`；不要再叠 `onTap` 调 `form.submit()`，否则一次点击提交两次。
3. `loading` 与 `disabled` 只留一个：`loading` 已能拦截点击，再叠 `disabled` 会丢掉加载动画样式。
4. 请求结束必须复位 `loading`（写在 `finally`），页面 `onUnload` 后不要再 `setData`。
5. 长文案不要用 `x-small`，微信端字体渲染偏大，按钮会换行撑高。
6. 覆盖圆角、宽度走 `custom-class` + `styleIsolation: 'apply-shared'`，不要改 node_modules 内样式；底部固定按钮需留安全区。

## 反例

```json
// 错误：路径写成包名且未构建 npm，页面直接白屏
{ "usingComponents": { "ant-button": "antd-mini" } }
```

```xml
<!-- 错误：submit 按钮又绑 onTap 调 form.submit()，一次点击提交两次 -->
<ant-button type="primary" htmlType="submit" onTap="onSubmit">提交订单</ant-button>
```

## 示例

```xml
<!-- pages/order/index.axml -->
<ant-form form="{{form}}" rules="{{rules}}" onFinish="onFinish">
  <ant-form-item name="receiver" label="收货人" required>
    <ant-input value="{{receiver}}" onChange="onReceiverChange" />
  </ant-form-item>
  <ant-button type="primary" size="large" htmlType="submit"
    loading="{{submitting}}" custom-class="submit-btn">提交订单</ant-button>
</ant-form>
```

```js
// pages/order/index.js：loading 只负责状态，提交入口唯一
Page({
  data: { form: 'orderForm', receiver: '', submitting: false },
  onReceiverChange(value) { this.setData({ receiver: value }); },
  async onFinish() {
    this.setData({ submitting: true });
    try { await my.request({ url: '/api/order', method: 'POST', data: { receiver: this.data.receiver } }); }
    finally { this.setData({ submitting: false }); }
  },
});
```
