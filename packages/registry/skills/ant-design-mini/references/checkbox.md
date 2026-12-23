---
skill: ant-design-mini
title: Checkbox
category: 数据录入
names: [Checkbox, CheckboxGroup]
summary: 多选框与多选组，整组由 value 配 onChange 受控，子项不各自维护选中态
---

# `Checkbox` / `CheckboxGroup`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

允许同时选中多个互不排斥的选项：兴趣标签、通知渠道、多项授权。`CheckboxGroup` 用数组 `value` 统一托管整组选中态，查询、全选、提交都基于这一个数组。

## 何时使用 / 何时不用

**用**
- 多个选项可以同时成立（"通知方式：短信、邮件、站内信"）。
- 需要"全选/反选"这类批量选择。
- 单个布尔勾选（同意协议、记住账号）可单独用 `Checkbox`。

**不用**
- 选项互斥：改用 `Radio` / `RadioGroup`。
- 需要强视觉提示的标签式多选：改用 `Selector` 的 `multiple`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `CheckboxGroup.value` | 选中值数组 | 受控，初值用 `[]` |
| `CheckboxGroup.onChange` | 变化回调，参数为新数组 | 回调里只 `setData` 数组 |
| `CheckboxGroup.disabled` | 整组禁用 | 禁用项不要留在提交数组里 |
| `Checkbox.value` | 子项标识 | 类型须与数组元素一致（`1` ≠ `'1'`） |
| `Checkbox.checked` | 单独使用时的选中态 | 组内不要再用 |
| `custom-class` | 业务类名 | 需 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 需同时声明 `"ant-checkbox": "antd-mini/es/Checkbox/index"` 与 `"ant-checkbox-group": "antd-mini/es/Checkbox/index"`（组与项同目录导出，具体以安装版本为准）。
2. 组内子项不要各自维护 `checked`：与 `CheckboxGroup.value` 不同步会出现"勾上了但提交没有"。
3. `Checkbox.value` 类型必须与 `value` 数组元素类型一致，数字 `1` 与字符串 `'1'` 不相等，是最常见的"回显不勾选"原因。
4. 全选基于选项全集求差集，不要简单 `push`，重复点击会产生重复值。
5. 提交前过滤禁用/`undefined` 项；选项文案较长时把文案与勾选框放在同一可点容器，扩大点击区。
6. 表单内由 `Form.Item` 的 `name` 托管数组，不要在 `onChange` 里再手动同步字段；两端勾选热区不同，密集选项需真机回归误触。

## 反例

```xml
<!-- 错误：子项各自维护 checked，与组 value 不同步，选中的没提交上去 -->
<ant-checkbox-group value="{{checkedList}}" onChange="onChange">
  <ant-checkbox a:for="{{options}}" value="{{item.value}}" checked="{{item.checked}}" />
</ant-checkbox-group>
```

## 示例

```xml
<!-- pages/notify/index.axml -->
<ant-checkbox-group value="{{channels}}" onChange="onChannelsChange">
  <ant-checkbox a:for="{{options}}" a:key="value" value="{{item.value}}">{{item.label}}</ant-checkbox>
</ant-checkbox-group>
<ant-button type="primary" onTap="onSave">保存</ant-button>
```

```js
// pages/notify/index.js：类型保持一致，全选按差集计算
Page({
  data: {
    options: [
      { label: '短信', value: 'sms' },
      { label: '邮件', value: 'email' },
      { label: '站内信', value: 'inbox' },
    ],
    channels: ['sms'],
  },
  onChannelsChange(list) { this.setData({ channels: list }); },
  onSelectAll() {
    const all = this.data.options.map((o) => o.value);
    this.setData({ channels: this.data.channels.length === all.length ? [] : all });
  },
  onSave() { my.request({ url: '/api/notify', method: 'POST', data: { channels: this.data.channels } }); },
});
```
