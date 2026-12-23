---
skill: ant-design-mini
title: Textarea
category: 数据录入
names: [Textarea]
summary: 多行文本输入，必须设 maxLength 并展示字数，长文本用 autoHeight 自适应
---

# `Textarea`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

多行文本录入：备注、评价内容、地址详情、申诉理由。相比 `Input`，它需要额外关注最大长度、字数提示与高度自适应，否则长文本会被截断或出现内部滚动。

## 何时使用 / 何时不用

**用**
- 备注、评价、意见反馈等自由文本。
- 地址详情、门牌号等可能较长的单段文本。
- 需要在下方展示"已输入 23/200"字数。

**不用**
- 单行字段（姓名、手机号）：改用 `Input`。
- 富文本、带格式编辑：小程序端需专用编辑器组件，不是 `Textarea` 的能力。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `value` | 文本内容，受控 | 初值 `''`，不要传 `undefined` |
| `onChange` | 值变化回调 | 只 `setData`，字数由 `value.length` 推导 |
| `maxLength` | 最大长度 | 必须与后端字段长度一致 |
| `autoHeight` | 高度随内容自适应 | 长文本必开 |
| `placeholder` | 占位文案 | 写明字数限制（"最多 200 字"） |
| `showCount` | 字数提示（版本支持） | 不支持时自己渲染计数 |

## 使用规范

1. `usingComponents` 写 `"ant-textarea": "antd-mini/es/Textarea/index"`，表单内与 `ant-form-item` 一起声明。
2. `maxLength` 必须显式设置且与后端一致：不设会被用户粘贴超长文案，接口直接报错。
3. 字数提示用 `value.length` 渲染，不要另存一份计数，否则删除文字后计数不减。
4. 长文本必须开 `autoHeight`，否则固定高度内出现内部滚动，与外层页面滚动嵌套后体验很差。
5. `autoHeight` 下高度随内容变化，在 `scroll-view` 内输入到页面底部时需滚动到可视区，键盘弹起会遮挡。
6. 提交前 `trim()`，全空格按空值校验；两端对 `maxLength` 截断时机不同（粘贴），换行符存储（`\n` 与 `\r\n`）展示前需统一。

## 反例

```xml
<!-- 错误：没设 maxLength，用户粘贴 5000 字，接口长度校验直接失败 -->
<ant-textarea value="{{remark}}" onChange="onRemarkChange" placeholder="请输入备注" />
```

```js
// 错误：另存一份字数，与 value 不同步，删除文字后计数不减
onRemarkChange(value) { this.setData({ remark: value, words: this.data.words + 1 }); }
```

## 示例

```xml
<!-- pages/feedback/index.axml -->
<ant-form form="{{form}}" rules="{{rules}}" onFinish="onFinish">
  <ant-form-item name="content" label="问题描述" required>
    <ant-textarea value="{{content}}" maxLength="{{200}}" autoHeight
      placeholder="请描述遇到的问题，最多 200 字" onChange="onContentChange" />
  </ant-form-item>
  <view class="counter">{{content.length}}/200</view>
  <ant-button type="primary" htmlType="submit" loading="{{submitting}}">提交</ant-button>
</ant-form>
```

```js
// pages/feedback/index.js
Page({
  data: {
    form: 'feedbackForm', content: '', submitting: false,
    rules: { content: [{ required: true, message: '请填写问题描述' }] },
  },
  onContentChange(value) { this.setData({ content: value }); },
  async onFinish({ content }) {
    this.setData({ submitting: true });
    try { await my.request({ url: '/api/feedback', method: 'POST', data: { content: content.trim() } }); }
    finally { this.setData({ submitting: false }); }
  },
});
```
