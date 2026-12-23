---
skill: ant-design-mini
title: styleIsolation
category: 样式覆盖
names: [styleIsolation]
summary: 页面或组件 json 设 apply-shared 让外部类名生效，禁止全局开 shared 造成污染
---

# `styleIsolation`

> Ant Design Mini（ant-design-mini）· 分类：样式覆盖
> 返回目录：[index.md](../index.md)

## 用途

控制小程序自定义组件与外部样式的作用域关系。要让 `custom-class` 传入的业务类名真正作用到组件内部节点，必须把宿主页面/组件的 `styleIsolation` 设为 `'apply-shared'`；不设置时样式被隔离，覆盖全部失效。

## 何时使用 / 何时不用

**用**
- 需要覆盖 `antd-mini` 组件样式（与 `custom-class` 配套）。
- 组件内需要复用页面的公共样式类（如 `.text-ellipsis`）。
- 排查"类名传了但样式没生效"的问题时。

**不用**
- 没有样式覆盖需求：保持默认隔离，隔离越强越不容易互相污染。
- 想让页面样式全量下发到所有子组件：改用 `shared` 是高风险做法，不要全局开。
- 只想调一个属性：用组件 `style` 内联即可，不必动隔离模式。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `apply-shared` | 外部样式可影响组件内部 | 覆盖组件样式的推荐值 |
| `isolated` | 完全隔离（通常为默认） | 外部样式不进入 |
| `shared` | 双向共享 | 易被外部样式意外污染，慎用 |
| 配置位置 | 页面/组件 json 顶层或组件 `options` | 支付宝与微信配置位置不同 |

## 使用规范

1. `apply-shared` 是覆盖 `antd-mini` 样式的前提，和 `custom-class` 必须成对出现，缺一无效。
2. 只在需要的页面开 `apply-shared`，不要写进 `app.json` 全局配置——全局放开后一个公共类名可能污染所有页面的组件。
3. 不要使用 `shared`：外部样式能反向进入组件，也会让组件样式外溢，排查成本极高。
4. 支付宝与微信的配置位置不同（json 字段 vs 组件 `options`），同一个项目两端都要配置并回归。
5. 开启后要复查页面已有样式是否意外命中组件内部节点，尤其是通用的 `.row`、`.title`、`.btn` 这类宽泛类名。
6. 类名统一加业务前缀（`order-`、`cart-`），从根本上降低开启隔离共享后的污染概率。
7. 升级 `antd-mini` 后复查一次覆盖效果：内部节点结构变化可能导致原有选择器命中不到。

## 反例

```json
// 错误：在 app.json 全局开 apply-shared，公共类名污染所有页面组件样式
{ "styleIsolation": "apply-shared" }
```

```json
// 错误：用 shared，组件内外样式互相渗透，出现难以定位的样式错乱
{ "styleIsolation": "shared" }
```

## 示例

```json
// pages/order/index.json：只在需要的页面开
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-button": "antd-mini/es/Button/index",
    "ant-list": "antd-mini/es/List/index",
    "ant-list-item": "antd-mini/es/List/ListItem/index"
  }
}
```

```xml
<!-- pages/order/index.axml：类名加前缀，降低污染概率 -->
<ant-list custom-class="order-list">
  <ant-list-item a:for="{{list}}" a:key="id" title="{{item.title}}" custom-class="order-item" />
</ant-list>
<ant-button type="primary" size="large" custom-class="order-submit">提交订单</ant-button>
```

```css
/* pages/order/index.acss：带前缀的类名 + 必要属性 */
.order-submit { width: 686rpx; margin: 24rpx auto; }
.order-item .order-title { font-weight: 500; }
```
