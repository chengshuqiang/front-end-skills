---
skill: ant-design-mini
title: Icon
category: 通用
names: [Icon]
summary: 内置图标按 type 取用，size 与 color 与文字基线对齐，避免用图片替代
---

# `Icon`

> Ant Design Mini（ant-design-mini）· 分类：通用
> 返回目录：[index.md](../index.md)

## 用途

统一使用组件内置图标集表达箭头、状态、操作入口等语义，通过 `type` 指定图标名，`size`、`color` 控制尺寸与颜色。相比切图，内置图标体积小、颜色可继承、多端渲染一致。

## 何时使用 / 何时不用

**用**
- 列表行的箭头、开关状态、支付方式等通用语义图标。
- 与文字并排的小图标（"预计 30 分钟送达"）。
- 需要跟随主题色变化的图标，用 `color` 传业务色值。

**不用**
- 品牌 Logo、运营活动插画：改用 `image` 加载 CDN 资源。
- 需要多色渐变或复杂插画：切图，内置图标是单色字体图标。
- 大尺寸装饰性图形（> 96rpx）：图片渲染更稳定。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `type` | 内置图标名，如 `SearchOutline` | 名称以安装版本的图标表为准 |
| `size` | `x-small` / `small` / `medium` / `large` 或数值 | 与相邻文字字号同档更协调 |
| `color` | 任意色值 | 不传则继承文字色 |
| `onTap` | 点击回调 | 图标无按压态，必要时外包 `view` |
| `custom-class` | 业务类名 | 需配合 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-icon": "antd-mini/es/Icon/index"`，图标字体随组件一起打进当前分包。
2. 图标名必须查安装版本的图标表，写错名字不报错、只是空白，排查时先怀疑图标名。
3. 图标与文字间距用父容器的 flex `gap` 或子元素 margin，不要用空格字符；两端空格宽度不一致会造成错位。
4. 图标与文字垂直对齐用 `align-items: center`，不要依赖 `line-height` 猜基线，微信端行高计算与支付宝不同。
5. 图标作可点击入口时，外层要包 `view` 并给最小点击区（≥ 64rpx），直接给 `Icon` 绑事件点击区过小。
6. 图标颜色不要写死在 `custom-class` 里覆盖 `color` 属性，两者同时存在时优先关系按版本实现不同。
7. 同一位置的图标语义保持固定（箭头只表示"可进入"），不要一处用箭头、一处用省略号表示同一操作。

## 反例

```xml
<!-- 错误：图标与文字用空格对齐，换行后错位 -->
<view><ant-icon type="SearchOutline" /><text>　搜索</text></view>
```

```xml
<!-- 错误：把 64rpx 的 PNG 当图标用，深浅色主题下无法变色且多一次请求 -->
<image src="/assets/icon-search.png" style="width: 32rpx; height: 32rpx;" />
```

## 示例

```xml
<!-- pages/list/index.axml：图标与文字同一行，点击区外包一层 -->
<ant-list>
  <ant-list-item title="配送方式" brief="{{deliveryText}}">
    <view slot="extra" class="row" onTap="onChooseDelivery">
      <ant-icon type="LocationOutline" size="small" color="#1677ff" />
      <text class="row-text">修改</text>
    </view>
  </ant-list-item>
</ant-list>
```

```json
// pages/list/index.json
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-icon": "antd-mini/es/Icon/index",
    "ant-list": "antd-mini/es/List/index",
    "ant-list-item": "antd-mini/es/List/ListItem/index"
  }
}
```
