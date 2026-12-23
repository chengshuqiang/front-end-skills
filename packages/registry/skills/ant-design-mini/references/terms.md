---
skill: ant-design-mini
title: Terms
category: 通用
names: [Terms]
summary: 登录与支付前的协议勾选组件，未勾选禁用主按钮并给出提示，禁止默认勾选
---

# `Terms`

> Ant Design Mini（ant-design-mini）· 分类：通用
> 返回目录：[index.md](../index.md)

## 用途

登录、下单、支付等环节的"我已阅读并同意《用户协议》《隐私政策》"勾选条。提供勾选框 + 富文案 + 协议入口的组合，把合规状态收敛到受控字段，主按钮据此启用或拦截。

## 何时使用 / 何时不用

**用**
- 手机号一键登录、注册页的协议确认。
- 提交订单、支付前的协议二次确认。
- 需要多个协议链接（用户协议 + 隐私政策 + 第三方共享清单）的场景。

**不用**
- 普通业务确认（"删除后不可恢复"）：改用 `Dialog` 二次确认（`visible` + `footer` 按钮）或原生 `my.confirm`。
- 需要用户主动选择是否接收营销信息：改用 `Checkbox` + 自定义文案。
- 单个协议链接的纯展示：改用 `view` + `text` 即可。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `checked` / `value` | 勾选状态，受控 | 字段名以安装版本为准，初始必须为 false |
| `onChange` | 勾选变化回调 | 回调里只 `setData` 状态 |
| `onTap` | 点击协议文案的回调 | 需区分勾选框区域与链接区域 |
| 默认插槽 | 协议富文本 | 链接需绑定跳转，不能只展示文字 |

## 使用规范

1. `usingComponents` 写 `"ant-terms": "antd-mini/es/Terms/index"`，与登录按钮同页声明。
2. 初始状态必须为未勾选，默认勾选属于合规问题，审核会被驳回。
3. 主按钮不要用 `disabled` 长期灰掉：未勾选时允许点击，点击后用 `my.showToast({ content: '请先阅读并同意协议', duration: 2000 })` 提示并滚动到勾选区，可提升转化。
4. 协议链接必须跳转到真实页面（webview 或原生页），两端跳转方式不同（`my.navigateTo` / `wx.navigateTo`），需封装一层跳转工具。
5. 勾选状态属于页面级 UI 状态，不要写进表单 `rules` 必填校验里——`Checkbox` 类型的必填提示位置不直观。
6. 切换登录方式或从协议页返回时重置勾选状态，避免"上次已同意"被静默复用。
7. 勾选框点击区要 ≥ 64rpx，文案与勾选框之间保持 12rpx 以上间距，方便单手点击。

## 反例

```js
// 错误：默认勾选，用户未阅读即视为同意，合规风险
Page({ data: { agreed: true } });
```

```xml
<!-- 错误：未勾选时把主按钮 disabled 且无任何提示，用户不知道卡在哪 -->
<ant-button type="primary" disabled="{{!agreed}}">登录</ant-button>
```

## 示例

```xml
<!-- pages/login/index.axml -->
<ant-terms checked="{{agreed}}" onChange="onAgreeChange" onTap="onOpenAgreement">
  我已阅读并同意《用户协议》与《隐私政策》
</ant-terms>
<ant-button type="primary" size="large" loading="{{logining}}" onTap="onLogin">
  手机号一键登录
</ant-button>
```

```js
// pages/login/index.js
Page({
  data: { agreed: false, logining: false },
  onAgreeChange(checked) { this.setData({ agreed: checked }); },
  onOpenAgreement() { my.navigateTo({ url: '/pages/webview/index?type=terms' }); },
  onLogin() {
    // 未勾选不灰置按钮，点击给明确提示
    if (!this.data.agreed) {
      my.showToast({ content: '请先阅读并同意协议', duration: 2000 });
      return;
    }
    this.setData({ logining: true });
  },
});
```
