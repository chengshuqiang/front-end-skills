---
skill: ant-design-mini
title: Toast
category: 反馈
names: [Toast]
summary: 轻提示，Toast 是受控组件（visible + duration，默认 2000ms）；轻量场景用 my.showToast，与 Toast 组件二选一
---

# `Toast`

> Ant Design Mini（ant-design-mini）· 分类：反馈
> 返回目录：[index.md](../index.md)

## 用途

不打断操作的轻提示：保存成功、复制成功、网络异常、请先勾选协议。`Toast` 是小程序里唯一的"无需用户决策"的反馈形态，`visible` 由页面 `data` 控制，`duration` 到期后自动收起并触发 `onClose`。

## 何时使用 / 何时不用

**用**
- 操作结果的即时反馈（成功/失败/提示）。
- 需要用户知悉但不需要决策的拦截（"请先选择地址"）。
- 复制、收藏这类无页面跳转的轻操作反馈。

**不用**
- 需要用户确认或选择：改用 `Dialog` 二次确认（`visible` + `footer` 按钮）。
- 错误详情需要完整展示（多条校验信息）：改用 `Modal` 或页面内错误区。
- 需要长时间停留的说明：改用 `NoticeBar`，Toast 会自动消失。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `visible` | 是否显示，受控 | 由页面 `data` 控制，`onClose` 里置 `false` |
| `content` | 提示文案 | ≤ 20 字，避免换行过长 |
| `duration` | 自动关闭时长（毫秒） | 默认 `2000`，需要久一点时显式传 |
| `type` | `success` / `error` / `warning` / `loading` / `alipay` | 只影响图标与色调 |
| `icon` / `image` | 自定义图标 / 自定义图片 | 需要业务图标时用 `image` |
| `showMask` / `maskCloseable` | 是否显示蒙层 / 蒙层可点关闭 | 阻塞式反馈才开蒙层 |
| `onClose` | 关闭回调（超时或点蒙层） | 必须在这里把 `visible` 置 `false` |

## 使用规范

1. 组件在页面 `json` 的 `usingComponents` 里声明一次：`"ant-toast": "antd-mini/es/Toast/index"`，模板里写 `<ant-toast />`。
2. `Toast` 是受控组件，只监听 `visible` 变化，没有命令式调用方法（不存在「组件名 + 方法名」这类调用形式）；不要按路径 `import { Toast }` 后当对象用，改用 `setData` 控制 `visible`。
3. 轻量场景直接用支付宝原生 `my.showToast({ content, duration })`，关闭用 `my.hideToast()`；微信端对应 `wx.showToast` / `wx.hideToast`。同一页面只选一种形态（原生 toast 或 `ant-toast`），不要混用。
4. `onClose` 必须把 `visible` 置 `false`，否则下一次 `setData` 同一状态时不会重新出现；`duration` 到期后组件自身也会走这个回调。
5. 页面 `onUnload` 之后不要再 `setData` 打开提示：异步回调里先判断页面状态，否则提示会挂在新页面上。
6. 文案要具体：写"删除失败，请重试"而不是"操作失败"，且不超过 20 字；不要在循环或滚动回调里连续触发，高频触发会互相覆盖。
7. 微信端 `antd-mini` 为 beta，事件写法为 `bindclose` 等微信语法，`my.showToast` 需替换为 `wx.showToast`，双端都要回归。

## 反例

```js
// 错误：按 React / antd-mobile 的习惯引入 Toast，指望拿到可调用的命令式对象
import { Toast } from 'antd-mini/es/Toast';
// antd-mini 的 Toast 是模板组件：必须在 axml 里声明 <ant-toast visible="{{...}}" />，
// 由 data 控制 visible 与 duration，这里 import 到的对象上没有任何触发显示的方法
```

```xml
<!-- 错误：只传 content 不传 visible，组件永远不会显示 -->
<ant-toast content="保存成功" />
```

## 示例

```xml
<!-- pages/address/index.axml：受控 Toast（需要自定义图标或类型时用） -->
<ant-form rules="{{rules}}" initialValues="{{initialValues}}" ref="formRef">
  <ant-form-item name="receiver" label="收货人" required message="请输入收货人姓名">
    <ant-input placeholder="请输入收货人姓名" />
  </ant-form-item>
  <ant-button type="primary" inline="{{false}}" loading="{{saving}}" onTap="onSave">保存地址</ant-button>
</ant-form>

<ant-toast visible="{{toastVisible}}" content="{{toastContent}}" type="{{toastType}}"
  duration="{{2000}}" onClose="onToastClose" />
```

```js
// pages/address/index.js：受控 toast + 卸载保护 + 明确文案
Page({
  data: {
    saving: false,
    unloaded: false,
    toastVisible: false,
    toastContent: '',
    toastType: 'success',
    initialValues: { receiver: '' },
    rules: { receiver: [{ required: true, message: '请输入收货人姓名' }] },
  },
  async onSave() {
    if (this.data.saving) return;
    this.setData({ saving: true });
    try {
      const values = await this.formRef.submit();
      await my.request({ url: '/api/address/save', method: 'POST', data: values });
      this.showToast('地址已保存', 'success');   // 受控 toast 随页面存活，跳转前先展示完再决定是否 navigateBack
    } catch (e) {
      this.showToast('保存失败，请重试', 'error');
    } finally {
      if (!this.data.unloaded) this.setData({ saving: false });
    }
  },
  showToast(content, type) {
    if (this.data.unloaded) return;               // 页面已销毁，不再提示
    this.setData({ toastVisible: false });        // 先复位，保证连续两次同样的提示也能显示
    this.setData({ toastContent: content, toastType: type, toastVisible: true });
  },
  onToastClose() {
    this.setData({ toastVisible: false });
  },
  onUnload() {
    this.data.unloaded = true;
    this.setData({ toastVisible: false });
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
    "ant-button": "antd-mini/es/Button/index",
    "ant-toast": "antd-mini/es/Toast/index"
  }
}
```

```js
// 更轻的写法：不引入组件，直接用原生轻提示（支付宝端）
my.showToast({ content: '地址已保存', duration: 2000 });
// 需要提前收起时
my.hideToast();
```
