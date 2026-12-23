---
skill: ant-design-mini
title: Divider
category: 通用
names: [Divider]
summary: 内容分隔线，direction 控制横竖，只做语义分隔不承担布局间距
---

# `Divider`

> Ant Design Mini（ant-design-mini）· 分类：通用
> 返回目录：[index.md](../index.md)

## 用途

在同一区块内表达"内容归属发生变化"的分隔线，例如卡片内的分区、列表尾部的说明区、行内两个操作的竖向分隔。`direction` 控制横向或纵向。

## 何时使用 / 何时不用

**用**
- 卡片内两组信息语义不同，需要一条细线区隔。
- 列表底部"没有更多了"与数据区之间需要明确分界。
- 行内两个文字操作（"编辑 | 删除"）之间需要竖向分隔。

**不用**
- 只想拉开垂直距离：改用 `WhiteSpace`，分隔线不该当间距用。
- 每个列表行之间都加线：`List` 自带分隔样式，重复加会出现双线。
- 需要整块区块切换：改用 `Card` 分组，比堆分隔线更清晰。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `direction` | `horizontal` / `vertical` | 默认横向；纵向需父容器有确定高度 |
| `style` | 内联样式，可调线色与上下留白 | 改线色优先走 `custom-class` |
| `custom-class` | 业务类名 | 需配合 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-divider": "antd-mini/es/Divider/index"`，不要漏掉 `/index`。
2. 纵向分隔必须放在 `display: flex` 的父容器里，否则高度为 0 不可见，这是最常见的"分隔线消失"原因。
3. 分隔线的间距用 `custom-class` 的 margin 控制，不要在外面再套空 `view` 撑高度。
4. 深色背景页面上默认线色对比不足，需用 `custom-class` 指定线色；两端默认线色略有差异，需双端确认。
5. 一个屏幕内横线不超过 3 条，超过说明信息层级没整理好，应改用 `Card` 分组。
6. 分隔线与 `List` 同行使用时，先把 `List` 自带分隔关掉再叠加，避免双线。

## 反例

```xml
<!-- 错误：纵向分隔放在普通 view 里，高度为 0，页面上看不见 -->
<view><ant-divider direction="vertical" /><text>编辑</text></view>
```

```xml
<!-- 错误：用 Divider 当间距，视觉上多出一条线 -->
<view>第一段</view><ant-divider /><view>第二段</view><ant-divider /><view>第三段</view>
```

## 示例

```xml
<!-- pages/card-detail/index.axml -->
<ant-card title="结算信息">
  <view class="row"><text>商品总额</text><text>¥{{amount}}</text></view>
  <ant-divider />
  <view class="row">
    <text>优惠券</text>
    <view class="ops">
      <text onTap="onEdit">修改</text>
      <ant-divider direction="vertical" />
      <text onTap="onClear">不使用</text>
    </view>
  </view>
</ant-card>
```

```json
// pages/card-detail/index.json
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-card": "antd-mini/es/Card/index",
    "ant-divider": "antd-mini/es/Divider/index"
  }
}
```
