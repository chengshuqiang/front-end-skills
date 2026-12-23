---
skill: ant-design-mini
title: WhiteSpace
category: 通用
names: [WhiteSpace]
summary: 统一垂直留白组件，size 分级取值，替代连续空 view 撑高度的写法
---

# `WhiteSpace`

> Ant Design Mini（ant-design-mini）· 分类：通用
> 返回目录：[index.md](../index.md)

## 用途

按设计规范的分级尺寸产生垂直间距，让页面留白来自同一套刻度（小、中、大），而不是每个页面各写一个 margin。改版调整间距时只改一处，视觉不会越拼越乱。

## 何时使用 / 何时不用

**用**
- `Card`、`List`、`Grid` 等块级组件之间的垂直间隔。
- 表单分组之间需要统一留白时。
- 需要按"重要分隔 / 一般分隔"区分间距档位时。

**不用**
- 需要精确像素值的一次性场景：直接在 `custom-class` 里写 margin 更直观。
- 左右水平间距：`WhiteSpace` 只管垂直，水平用父容器 `gap` 或子元素 margin。
- 想用它把内容推到页面底部：改用 `flex: 1` 布局。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `size` | `small` / `medium` / `large` 等档位 | 具体档位与像素以安装版本为准 |
| `style` | 内联高度覆盖 | 临时调试用，不要长期写死像素 |
| `custom-class` | 业务类名 | 需配合 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-white-space": "antd-mini/es/WhiteSpace/index"`，它是独立组件，不会随 `List`/`Card` 一起被引入。
2. 同一页面只用 2~3 个档位；出现 5 种以上间距说明设计未统一，应回归设计稿的间距刻度。
3. 一个页面连续出现两个 `WhiteSpace` 等于手写间距翻倍，需合并成一个更大档位。
4. 列表渲染中用 `WhiteSpace` 不要在最后一项后面也留白，可用条件渲染 `a:if` 或改为容器 `gap`。
5. `WhiteSpace` 在 `scroll-view` 内同样占用高度，分页加载时不要每页尾部都追加，否则累积空白越来越长。
6. 深色模式或主题切换时 `WhiteSpace` 只有高度没有背景，父容器背景变化会直接穿透，需确认视觉无割裂。

## 反例

```xml
<!-- 错误：用 3 个空 view 撑间距，改版时无法统一调整 -->
<view style="height: 10px"></view><view style="height: 10px"></view><view style="height: 10px"></view>
```

```xml
<!-- 错误：连续两个 WhiteSpace，间距等于两档相加，与设计稿不符 -->
<ant-white-space size="medium" /><ant-white-space size="medium" />
```

## 示例

```xml
<!-- pages/home/index.axml：块之间只用两档留白 -->
<ant-card title="我的订单">
  <ant-grid columns="{{3}}" items="{{orderEntries}}" onTap="onOrderTap" />
</ant-card>

<ant-white-space size="medium" />

<ant-card title="推荐商品">
  <ant-list items="{{recommendList}}" />
</ant-card>

<ant-white-space size="small" />
```

```json
// pages/home/index.json
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-card": "antd-mini/es/Card/index",
    "ant-grid": "antd-mini/es/Grid/index",
    "ant-list": "antd-mini/es/List/index",
    "ant-white-space": "antd-mini/es/WhiteSpace/index"
  }
}
```
