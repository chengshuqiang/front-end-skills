---
skill: ant-design-mini
title: Collapse
category: 布局
names: [Collapse]
summary: 折叠面板收纳 FAQ 与分组信息，展开项受控且默认最多展开一个
---

# `Collapse`

> Ant Design Mini（ant-design-mini）· 分类：布局
> 返回目录：[index.md](../index.md)

## 用途

把多组内容折叠成可展开条目，降低首屏信息量：帮助中心 FAQ、筛选条件分组、详情页的补充说明。展开项由数据控制，便于记住用户展开状态。

## 何时使用 / 何时不用

**用**
- FAQ、协议条款、帮助说明等长文案分组展示。
- 详情页"更多信息"默认收起、按需展开。
- 分组多但每组内容短，需要压缩页面高度。

**不用**
- 整页级的内容分栏切换：改用 `Tabs`。
- 折叠区里是长列表：收起也会渲染节点，改用 `Popup` 或独立页面。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `items` | 面板数组，含标题与内容 | 字段名（`title`/`content` 或 `key`）随版本不同 |
| `current` / `activeKey` | 当前展开项 | 字段名以安装版本为准，受控写法 |
| `accordion` | 是否手风琴（同时只开一个） | 面板多时建议开启 |
| `onChange` | 展开项变化回调 | 回调里只 `setData` 展开标识 |
| 默认插槽 / `custom-class` | 自定义面板内容 / 业务类名 | 自定义时不依赖 `items` 字段 |

## 使用规范

1. `usingComponents` 写 `"ant-collapse": "antd-mini/es/Collapse/index"`，随页面分包引入，不要放进主包公共库。
2. 默认展开项不超过 1 个，多组同时展开等于没折叠，首屏依然很长。
3. 折叠不等于不渲染：收起状态节点仍在，折叠区里禁止放长列表，否则首屏渲染耗时不变。
4. `items` 在 `onLoad` 里算好一次，展开/收起只改 `current`，不要每次切换重建数组。
5. 只有一项可展开时不要用 `Collapse`，按钮 + `a:if` 更省节点、状态更直观。
6. 点击区覆盖整行标题而非只绑文字；两端展开动画不同，支付宝偶发高度跳变需真机确认。

## 反例

```js
// 错误：每次切换都重建 items，长列表整体重排导致卡顿
onChange(key) { this.setData({ items: this.data.items.map((it) => ({ ...it, active: it.key === key })) }); }
```

```xml
<!-- 错误：折叠区里塞几十条卡片，收起后依然渲染全部节点 -->
<ant-collapse items="{{faq}}"><ant-card a:for="{{goods}}" title="{{item.title}}" /></ant-collapse>
```

## 示例

```xml
<!-- pages/faq/index.axml -->
<ant-collapse items="{{faqItems}}" current="{{activeKey}}" accordion
  onChange="onCollapseChange" custom-class="faq-collapse" />
```

```js
// pages/faq/index.js：只更新展开标识，不重建数组
Page({
  data: { activeKey: '', faqItems: [] },
  onLoad() {
    this.setData({
      faqItems: [
        { key: 'a', title: '如何申请退款？', content: '在订单详情页点击申请退款。' },
        { key: 'b', title: '运费谁承担？', content: '非质量问题由买家承担运费。' },
      ],
    });
  },
  onCollapseChange(key) { this.setData({ activeKey: key }); },
});
```
