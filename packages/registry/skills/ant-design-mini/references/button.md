---
skill: ant-design-mini
title: Button
category: 通用
names: [Button]
summary: 按钮主次层级（type 仅 primary/default/text）、inline 决定 size 是否生效、loading 防重复提交与 form-type 提交入口
---

# `Button`

> Ant Design Mini（ant-design-mini）· 分类：通用
> 返回目录：[index.md](../index.md)

## 用途

小程序里所有可点击操作入口的统一样式：表单提交、弹层确认、行内操作、底部固定主按钮。用 `type`、`size`、`danger`、`loading` 表达重要级与当前状态，替代 `view` 自造的点击块。

## 何时使用 / 何时不用

**用**
- 表单提交、弹层确认这类唯一主操作，用 `type="primary"`。
- 同组次要操作（取消、稍后再说），用 `type="default"`；纯文字按钮用 `type="text"`。
- 删除、解绑等不可恢复操作，在 primary 基础上叠 `danger` 布尔属性。

**不用**
- 纯文字跳转入口：改用 `view` + 文本，或 `List` 的 `arrow`。
- 状态展示（已支付、已关闭）：改用 `Tag`，不要用 disabled 按钮伪装。
- 需要自定义点击块布局（带徽标、带进度）：用 `view` 包一层，不要把按钮当容器。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `type` | `primary` / `default` / `text` | 一屏只放一个 primary，没有 ghost |
| `size` | `small` / `medium` / `large` | 仅在 `inline` 下生效，块级按钮宽度由容器决定 |
| `inline` | 布尔，行内按钮（宽度随内容） | 多按钮并排时打开 |
| `danger` | 布尔，危险色 | 与 `type` 叠加，不是独立 type 值 |
| `disabled` | 布尔，禁用 | 与 `loading` 只留一个 |
| `loading` | 布尔，加载态并拦截点击 | 请求前 true，`finally` 中复位 |
| `form-type` | `submit` / `reset` 等表单行为 | 表单提交写 `submit`，与实例 `submit()` 二选一 |
| `onTap` / `catchTap` | 点击回调（`catchTap` 阻止冒泡） | 与 `form-type="submit"` 不要同时承担提交 |
| `custom-class` | 业务类名 | 需页面 json 配 `apply-shared` |

## 使用规范

1. `usingComponents` 写 `"ant-button": "antd-mini/es/Button/index"`；组件不提供 JS 侧的命令式对象，不需要 `import { Button }`。
2. 表单提交按钮写 `form-type="submit"`（放在 `ant-form` 内），或改用 `onTap` 调表单实例的 `submit()`；两者不要并存，并存会提交两次。
3. `loading` 与 `disabled` 只留一个：`loading` 已能拦截点击，再叠 `disabled` 会丢掉加载动画样式。
4. 请求结束必须复位 `loading`（写在 `finally`），页面 `onUnload` 后不要再 `setData`。
5. `size` 只在 `inline` 时生效：需要固定尺寸的小按钮就写 `inline` + `size="small"`，块级按钮的宽度交给外层容器控制。
6. 覆盖圆角、宽度走 `custom-class` + `styleIsolation: 'apply-shared'`，不要改 node_modules 内样式；底部固定按钮需留安全区。
7. 微信端为 beta：事件用 `bindtap` / `catchtap`，`form-type` 支持度以安装版本为准，双端都要回归点击与提交。

## 反例

```json
// 错误：路径写成包名且未构建 npm，页面直接白屏
{ "usingComponents": { "ant-button": "antd-mini" } }
```

```xml
<!-- 错误：type 用了不存在的 ghost；同时给提交按钮叠 onTap，一次点击提交两次 -->
<ant-button type="ghost" form-type="submit" onTap="onSubmit">提交订单</ant-button>
```

## 示例

```xml
<!-- pages/order/index.axml：唯一的提交入口 + loading 拦截重复点击 -->
<ant-form rules="{{rules}}" initialValues="{{initialValues}}" ref="formRef">
  <ant-form-item name="receiver" label="收货人" required message="请输入收货人姓名">
    <ant-input placeholder="请输入收货人姓名" />
  </ant-form-item>
  <ant-button type="primary" inline="{{false}}" loading="{{submitting}}" custom-class="submit-btn"
    onTap="onSubmit">提交订单</ant-button>
</ant-form>

<view class="row">
  <ant-button type="default" inline size="small" onTap="onCancel">取消</ant-button>
  <ant-button type="text" inline size="small" onTap="onHelp">帮助</ant-button>
</view>
```

```js
// pages/order/index.js：loading 只负责状态，提交入口唯一
Page({
  data: {
    submitting: false,
    initialValues: { receiver: '' },
    rules: { receiver: [{ required: true, message: '请输入收货人姓名' }] },
  },
  async onSubmit() {
    if (this.data.submitting) return;
    this.setData({ submitting: true });
    try {
      const values = await this.formRef.submit();
      await my.request({ url: '/api/order', method: 'POST', data: values });
      my.showToast({ content: '已提交', duration: 2000 });
    } catch (err) {
      // 校验错误由 FormItem 就地展示
    } finally {
      this.setData({ submitting: false });
    }
  },
  onCancel() { my.navigateBack(); },
  onHelp() { my.navigateTo({ url: '/pages/help/index' }); },
});
```

```json
// pages/order/index.json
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
