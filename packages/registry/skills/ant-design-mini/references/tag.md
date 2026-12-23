---
skill: ant-design-mini
title: Tag
category: 数据展示
names: [Tag]
summary: 状态标签，颜色与业务状态全站一一对应，同一状态不要在不同页面换色
---

# `Tag`

> Ant Design Mini（ant-design-mini）· 分类：数据展示
> 返回目录：[index.md](../index.md)

## 用途

用小块彩色标签表达状态与分类：订单状态（待付款/已发货）、商品属性（新品/包邮）、内容来源。状态与颜色映射一旦固定，用户扫一眼颜色即可判断，不必逐字阅读。

## 何时使用 / 何时不用

**用**
- 列表行/卡片右上角展示订单状态、审核状态。
- 商品卡标注"新品""直降""包邮"。
- 内容分类、来源标记（"官方""转载"）。

**不用**
- 数量与未读提示：改用 `Badge`。
- 可点击的筛选项：改用 `Selector`，标签看起来不像可点。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `color` | 标签颜色（预设或色值） | 与状态一一映射，不要随手取色 |
| `type` | 描边/填充等形态（版本支持度不同） | 同一页面只用一种形态 |
| `onTap` | 点击回调 | 可点击标签需有视觉反馈 |
| 默认插槽 | 标签文案 | 2~4 字最佳 |

## 使用规范

1. `usingComponents` 写 `"ant-tag": "antd-mini/es/Tag/index"`，列表页同包声明。
2. 建立状态 → 颜色映射表并集中维护（如 `STATUS_MAP`），禁止在模板里散落三元表达式。
3. 同一状态全站同一颜色：待付款=橙、已完成=绿、已取消=灰，换页面换色会让用户误判。
4. 文案 2~4 字，超过 6 字会换行撑高行高，长状态要精简（"等待商家发货"→"待发货"）。
5. 颜色保证对比度（浅填充 + 深文字），不要只用颜色传达状态，要配文字。
6. 可点击标签加 `onTap` 与按压反馈；一行最多 2 个标签；两端颜色预设命名不同，自定义色值更稳且需双端对比。

## 反例

```xml
<!-- 错误：模板里散落三元表达式，同一状态在不同页面颜色不一致 -->
<ant-tag color="{{item.status === 'paid' ? 'green' : 'red'}}">{{item.statusText}}</ant-tag>
```

## 示例

```xml
<!-- pages/order/index.axml：状态映射来自 data，模板保持干净 -->
<ant-list>
  <ant-list-item a:for="{{list}}" a:key="id" title="{{item.title}}" brief="{{item.time}}">
    <ant-tag slot="extra" color="{{item.tagColor}}">{{item.tagText}}</ant-tag>
  </ant-list-item>
</ant-list>
```

```js
// pages/order/index.js：状态映射集中维护
const STATUS_MAP = {
  unpaid: { text: '待付款', color: 'orange' },
  paid: { text: '待发货', color: 'blue' },
  shipped: { text: '已发货', color: 'green' },
  closed: { text: '已关闭', color: 'grey' },
};

Page({
  data: { list: [] },
  async onLoad() {
    const res = await my.request({ url: '/api/order/list' });
    this.setData({
      list: res.data.list.map((it) => {
        const s = STATUS_MAP[it.status] || { text: '未知', color: 'grey' };
        return { ...it, tagText: s.text, tagColor: s.color };
      }),
    });
  },
});
```
