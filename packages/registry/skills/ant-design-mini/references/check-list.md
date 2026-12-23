---
skill: ant-design-mini
title: CheckList
category: 数据展示
names: [CheckList]
summary: 列表式单选或多选组件，items 配受控值，适合地址与支付方式这类逐条选择
---

# `CheckList`

> Ant Design Mini（ant-design-mini）· 分类：数据展示
> 返回目录：[index.md](../index.md)

## 用途

把"逐条阅读后选择"做成列表：确认订单时选收货地址、选支付方式、勾选服务项目。相比 `Radio`/`Checkbox`，每项可带标题、描述与扩展区，信息量大且整行可点。

## 何时使用 / 何时不用

**用**
- 选项带多行信息（地址详请 + 联系人 + 电话）。
- 单选但需要整行可点的大点击区（支付方式）。
- 多选且需要看到总价变化的场景（勾选服务项目）。

**不用**
- 选项只有短标签（"男/女"）：改用 `Radio` / `Selector`。
- 只是展示列表而不需要选择：改用 `List` + `ListItem`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `items` | 选项数组（标题、描述、扩展） | 字段名以安装版本为准 |
| `value` | 选中值；多选为数组 | 单选标量、多选数组，不要混用 |
| `multiple` | 是否多选 | 多选时 `value` 必须是数组 |
| `onChange` | 选择变化回调 | 回调里只 `setData` |
| `onSelect` | 单项点击回调（版本支持度不同） | 需要行内操作时用它取索引 |

## 使用规范

1. `usingComponents` 写 `"ant-check-list": "antd-mini/es/CheckList/index"`，与页面分包同声明。
2. `multiple` 与 `value` 类型必须一致：多选传标量会导致所有项都不选中，单选传数组会整列高亮。
3. `items` 的 `value` 字段必须唯一，重复值会让选中态同时命中多行。
4. 选项超过一屏时让页面自然滚动，不要嵌进 `scroll-view`，否则整行点击与滚动抢手势。
5. 地址类选中结果要同步刷新运费与可用支付方式，不要等提交才更新，用户会以为价格没变。
6. 默认选中项（默认地址）要在首屏前确定，避免渲染后跳变；两端 `items` 是否支持嵌套 `extra` 不同，换端必须回归。

## 反例

```js
// 错误：多选却把 value 存成字符串，所有项都不选中，用户以为点不动
this.setData({ multiple: true, selected: '' });
```

```xml
<!-- 错误：CheckList 嵌在 scroll-view 里，滑动到底后整行点击失灵 -->
<scroll-view scroll-y><ant-check-list items="{{addressList}}" value="{{addressId}}" /></scroll-view>
```

## 示例

```xml
<!-- pages/confirm/index.axml -->
<ant-check-list items="{{addressList}}" value="{{addressId}}" onChange="onAddressChange" />
<ant-button type="primary" loading="{{submitting}}">提交订单</ant-button>
```

```js
// pages/confirm/index.js：单选值用唯一 ID，选择后同步运费
Page({
  data: { addressList: [], addressId: '', freight: 0, submitting: false },
  async onLoad() {
    const res = await my.request({ url: '/api/address/list' });
    const list = res.data.list;
    const def = list.find((it) => it.isDefault) || list[0];
    this.setData({ addressList: list, addressId: def ? def.id : '' });
    if (def) this.refreshFreight(def.id);
  },
  onAddressChange(value) { this.setData({ addressId: value }); this.refreshFreight(value); },
  async refreshFreight(addressId) {
    const res = await my.request({ url: `/api/freight?addressId=${addressId}` });
    this.setData({ freight: res.data.freight });
  },
});
```
