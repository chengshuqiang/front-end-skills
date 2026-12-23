---
skill: ant-design-mini
title: submit()
category: Form 实例方法与校验
names: [submit()]
summary: 表单实例方法，触发校验并返回 Promise：校验通过得到表单值，失败抛错；与表单内 form-type="submit" 按钮二选一
---

# `submit()`

> Ant Design Mini（ant-design-mini）· 分类：Form 实例方法与校验
> 返回目录：[index.md](../index.md)

## 用途

主动触发表单校验并拿到表单值：键盘"完成"、自定义导航按钮、弹层底部自绘操作栏。它是 `Form` 实例上的方法（`this.formRef.submit()`），返回 Promise——校验通过时 resolve 出表单值，失败时 reject（错误信息里带字段与提示），因此请求写在 `await` 之后即可。

## 何时使用 / 何时不用

**用**
- 提交入口是自定义结构（吸底操作栏、自定义导航栏按钮）。
- 需要在输入框 `onConfirm` 里直接提交（单字段快速提交）。
- 需要在提交前做额外前置判断，再决定是否触发校验。

**不用**
- 表单内已经有 `form-type="submit"` 的按钮：两者并存会触发两次校验与提交，只保留一种。
- 想绕过校验直接提交：属数据风险，应先补齐 `rules`。
- 只是想读当前值：改用 `getFieldsValue()`，不要为了取值触发一次校验。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `this.formRef.submit()` | 触发校验并返回 Promise | 实例由表单的 `ref` 提供 |
| `then(values)` | 校验通过，拿到表单值 | 请求用这份值，不要用页面 `data` 副本 |
| `catch(err)` | 校验失败，`err` 含字段与提示 | 错误已由 FormItem 就地展示，别再重复弹提示 |
| `form-type="submit"` | 声明式提交入口（写在表单内按钮上） | 与实例 `submit()` 二选一 |

## 使用规范

1. 一个表单只保留一种提交入口：表单内按钮的 `form-type="submit"`，或 `onTap` 里调实例 `submit()`。
2. 调用前加标志位（如 `submitting`）：`submit()` 本身不拦截重复触发，连点会重复提交。
3. 在节点渲染完成后再调用（`onReady` 之后或用户交互回调里）；`onLoad` 里实例可能还未建立。
4. 不要假设一定拿到值：`await` 抛错就是校验失败，`try/catch` 里要区分"校验失败"与"请求失败"，前者不再弹提示，后者给可行动文案。
5. 需要异步前置检查（如实名校验）时先 `await` 再调 `submit()`，避免两次弹窗。
6. 弹层内提交成功后先关弹层（`visible: false`）再重置；页面 `onUnload` 后不再调用；返回值的具体结构以安装版本为准。
7. 微信端为 beta，事件写法为 `bindtap` / `catchtap`，实例挂载方式与支付宝可能不同，跨端要在两端各自回归提交链路。

## 反例

```js
// 错误：在 onLoad 里调用，表单节点还没渲染，实例可能不存在
onLoad() { this.formRef.submit(); }
```

```xml
<!-- 错误：form-type="submit" 与 onTap 里再调实例 submit() 并存，一次点击提交两次 -->
<ant-button type="primary" form-type="submit" onTap="onSubmit">保存</ant-button>
```

## 示例

```xml
<!-- pages/profile/index.axml：唯一提交入口在自定义吸底栏 -->
<ant-form rules="{{rules}}" initialValues="{{initialValues}}" ref="formRef">
  <ant-form-item name="nickname" label="昵称" required message="请输入昵称">
    <ant-input placeholder="请输入昵称" onConfirm="onSubmit" />
  </ant-form-item>
  <ant-form-item name="sign" label="签名">
    <ant-textarea maxLength="{{50}}" placeholder="一句话介绍自己" />
  </ant-form-item>
</ant-form>

<view class="footer-bar">
  <ant-button type="primary" inline="{{false}}" loading="{{submitting}}" onTap="onSubmit">保存</ant-button>
</view>
```

```js
// pages/profile/index.js：单一入口 + 防重复 + 区分校验失败与请求失败
Page({
  data: {
    submitting: false,
    initialValues: { nickname: '', sign: '' },
    rules: { nickname: [{ required: true, message: '请输入昵称' }] },
  },

  async onSubmit() {
    if (this.data.submitting) return;
    if (!this.formRef || typeof this.formRef.submit !== 'function') return;   // 能力判断

    let values = null;
    try {
      values = await this.formRef.submit();          // 校验失败在这里抛错
    } catch (err) {
      // 校验错误已展示在 FormItem 下方，这里只做定位（可选）
      console.warn('校验失败', err);
      return;
    }

    this.setData({ submitting: true });
    try {
      await my.request({ url: '/api/profile', method: 'POST', data: values });
      my.showToast({ content: '已保存', duration: 2000 });
    } catch (e) {
      my.showToast({ content: '保存失败，请重试', duration: 2000 });
    } finally {
      this.setData({ submitting: false });
    }
  },
});
```

```json
// pages/profile/index.json
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-form": "antd-mini/es/Form/index",
    "ant-form-item": "antd-mini/es/Form/FormItem/index",
    "ant-input": "antd-mini/es/Input/index",
    "ant-textarea": "antd-mini/es/Textarea/index",
    "ant-button": "antd-mini/es/Button/index"
  }
}
```
