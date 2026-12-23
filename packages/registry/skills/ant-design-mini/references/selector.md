---
skill: ant-design-mini
title: Selector
category: 数据录入
names: [Selector]
summary: 标签式单选多选组件，options 用 label/value 声明，multiple 控制是否多选
---

# `Selector`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

把选项做成可点击的标签块，适合"少量选项 + 需要强视觉反馈"的场景：偏好标签、筛选项、常用语。相比 `Radio`/`Checkbox`，它在移动端点击区更大、选中态更明显。

## 何时使用 / 何时不用

**用**
- 2~12 个选项、需要一眼看到全部可选项。
- 多选偏好标签（"喜欢的设计风格"）。
- 需要横向换行排列、节省纵向空间。

**不用**
- 选项超过 20 个：改用 `Picker`，标签墙会淹没页面。
- 需要逐条长文案说明：改用 `Radio` 或 `CheckList`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `options` | `{ label, value }[]` | `value` 类型需与回填值一致 |
| `value` | 单选为标量，多选为数组 | 多选初值用 `[]` |
| `multiple` | 是否多选 | 多选时 `value` 必须是数组 |
| `onChange` | 变化回调 | 单选返回标量，多选返回数组 |
| `maxSelectedNum` | 多选上限（版本支持度不同） | 不支持时在 `onChange` 里自行截断 |

## 使用规范

1. `usingComponents` 写 `"ant-selector": "antd-mini/es/Selector/index"`，与所在页面同包声明。
2. `multiple` 与 `value` 类型必须匹配：多选传标量会导致选中态全空，单选传数组会全部高亮。
3. 多选回写数组要新建引用（`[...list]`），原地 `push` 后 `setData` 同引用可能不触发更新。
4. 有选择上限时在 `onChange` 里判断长度并截断，同时提示"最多选择 3 项"。
5. 选项文案控制在 2~6 字，过长会撑成单列，破坏标签墙密度。
6. `options` 不要有重复 `value`，否则选中态同时命中多个；提交前把标签映射成业务编码，两端默认内边距与换行间距不同，需按窄屏回归一行放几个。

## 反例

```js
// 错误：多选场景原地 push，引用未变，页面可能不刷新
onChange(value) { this.data.tags.push(value); this.setData({ tags: this.data.tags }); }
```

```xml
<!-- 错误：multiple 为 true 但 value 传了字符串，所有标签都不高亮 -->
<ant-selector multiple options="{{options}}" value="{{tag}}" onChange="onChange" />
```

## 示例

```xml
<!-- pages/preference/index.axml -->
<view class="section-title">请选择感兴趣的内容（最多 3 项）</view>
<ant-selector multiple options="{{options}}" value="{{selected}}" onChange="onSelectChange" />
<ant-button type="primary" onTap="onSubmit">完成</ant-button>
```

```js
// pages/preference/index.js：多选新建引用 + 上限截断
Page({
  data: {
    options: [
      { label: '数码', value: 'digital' },
      { label: '家居', value: 'home' },
      { label: '运动', value: 'sports' },
    ],
    selected: [],
  },
  onSelectChange(value) {
    const list = Array.isArray(value) ? value : [value];
    if (list.length > 3) return my.showToast({ content: '最多选择 3 项', duration: 2000 });
    this.setData({ selected: [...list] });   // 新建引用
  },
  onSubmit() { my.request({ url: '/api/preference', method: 'POST', data: { tags: this.data.selected } }); },
});
```
