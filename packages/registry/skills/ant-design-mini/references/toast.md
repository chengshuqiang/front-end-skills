---
skill: ant-design-mini
title: Toast
category: 反馈
names: [Toast]
summary: 操作结果轻提示，Toast.show 必须显式给 duration，页面卸载后禁止调用
---

# `Toast`

> Ant Design Mini（ant-design-mini）· 分类：反馈
> 返回目录：[index.md](../index.md)

## 用途

不打断操作的轻提示：保存成功、复制成功、网络异常、请先勾选协议。命令式调用、自动消失，不需要在模板里声明，也不抢占页面布局。

## 何时使用 / 何时不用

**用**
- 操作结果的即时反馈（成功/失败/提示）。
- 需要用户知悉但不需要决策的拦截（"请先选择地址"）。
- 复制、收藏这类无页面跳转的轻操作反馈。

**不用**
- 需要用户确认或选择：改用 `Dialog.confirm`。
- 错误详情需要完整展示（多条校验信息）：改用 `Modal` 或页面内错误区。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `Toast.show({ content, duration })` | 显示提示 | `duration` 必须显式给，单位毫秒 |
| `Toast.hide()` | 主动关闭 | 页面跳转前建议先 hide |
| `type` | 图标类型（成功/失败/加载） | 取值以安装版本为准 |
| `content` | 提示文案 | ≤ 20 字，避免换行过长 |

## 使用规范

1. 按路径引入：`import { Toast } from 'antd-mini/es/Toast'`，禁止整包引入。
2. `duration` 必须显式传入（建议 2000ms），不传时部分版本会立即消失或一直停留，两端默认值不一致。
3. 页面 `onUnload` 之后不要再调用 `Toast.show`，异步回调里调用会报错或提示挂在新页面上。
4. 跳转前先 `Toast.hide()`，否则提示会跟着新页面残留一小段。
5. 文案要具体：写"删除失败，请重试"而不是"操作失败"，且不超过 20 字。
6. 不要在循环或滚动回调里调用 Toast，高频调用会排队堆积；拦截类提示要与页面状态联动（滚动到对应区域），只弹提示用户不知道去哪改。

## 反例

```js
// 错误：不传 duration，部分版本立即消失，用户看不到提示
Toast.show({ content: '保存成功' });
```

## 示例

```xml
<!-- pages/address/index.axml -->
<ant-button type="primary" loading="{{saving}}" onTap="onSave">保存地址</ant-button>
```

```js
// pages/address/index.js：显式 duration + 卸载保护 + 明确文案
import { Toast } from 'antd-mini/es/Toast';

Page({
  data: { saving: false, unloaded: false },
  async onSave() {
    if (this.data.saving) return;
    this.setData({ saving: true });
    try {
      await my.request({ url: '/api/address/save', method: 'POST', data: this.data.form });
      if (this.data.unloaded) return;                  // 页面已销毁，不再提示
      Toast.show({ content: '地址已保存', duration: 2000 });
      my.navigateBack();
    } catch (e) {
      if (this.data.unloaded) return;
      Toast.show({ content: '保存失败，请重试', duration: 2000 });
    } finally {
      if (!this.data.unloaded) this.setData({ saving: false });
    }
  },
  onUnload() {
    this.data.unloaded = true;
    Toast.hide();                                      // 跳转前清理提示
  },
});
```
