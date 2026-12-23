---
skill: ant-design-mini
title: Container
category: 通用
names: [Container]
summary: 页面内容通用容器，统一内边距与背景，禁止多层嵌套叠加间距
---

# `Container`

> Ant Design Mini（ant-design-mini）· 分类：通用
> 返回目录：[index.md](../index.md)

## 用途

页面主体内容的通用外层容器，负责统一左右内边距、背景色与最小高度。把"页面留白"收敛到一处，避免每个业务块各写一套 padding，长页面拼装时出现左右不对齐。

## 何时使用 / 何时不用

**用**
- 页面主体内容需要一个统一左右边距的包裹层时。
- 多个 `Card`、`List` 需要统一背景与间距时。
- 需要给整页设置最小高度、避免短内容页底部露白时。

**不用**
- 只需要垂直间距：改用 `WhiteSpace`，不要用 `Container` 撑。
- 需要固定底栏与滚动区分离：改用自己写的 `scroll-view` 布局 + `SafeArea`。
- 组件内部再包一层容器：会叠加内边距，直接在业务样式里写 `padding`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| 默认插槽 | 容器内容 | 内容按普通流排列 |
| `style` | 内联样式 | 临时调整背景/高度，不要长期堆叠 |
| `custom-class` | 业务类名 | 需配合 `styleIsolation: 'apply-shared'` |
| `onTap` | 点击回调 | 容器本身不可交互，事件应绑在子元素 |

## 使用规范

1. `usingComponents` 写 `"ant-container": "antd-mini/es/Container/index"`，路径必须指到 `es/` 下的 `index`。
2. 一个页面只放一层 `Container`；嵌套两层会出现双倍内边距，且两端叠加结果不同，排查成本高。
3. 需要整页滚动时，滚动容器放在 `Container` 外层或用页面原生滚动，不要把 `scroll-view` 塞进固定高度的 `Container` 里。
4. 页面内已有 `Card` / `List` 自带外边距时，用 `custom-class` 收敛而不是改组件内部样式。
5. 底部有固定操作栏时，`Container` 要预留底部 padding（含安全区），否则最后一条内容被遮挡。
6. 背景色优先用页面级样式统一设置，`Container` 只管内容区；两端对背景色透传处理不同，需要双端看一遍。

## 反例

```xml
<!-- 错误：两层 Container 嵌套，左右内边距翻倍，内容明显偏窄 -->
<ant-container><ant-container><ant-card title="订单">...</ant-card></ant-container></ant-container>
```

```css
/* 错误：直接改组件内部类名，升级后失效 */
.ant-container { padding: 0 !important; }
```

## 示例

```xml
<!-- pages/detail/index.axml -->
<ant-container custom-class="page-body">
  <ant-card title="订单信息" thumb="{{thumb}}">
    <view class="row">订单号：{{orderNo}}</view>
  </ant-card>
  <ant-white-space size="medium" />
  <ant-list>
    <ant-list-item title="收货地址" brief="{{address}}" arrow />
  </ant-list>
</ant-container>
```

```json
// pages/detail/index.json
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-container": "antd-mini/es/Container/index",
    "ant-card": "antd-mini/es/Card/index",
    "ant-list": "antd-mini/es/List/index",
    "ant-list-item": "antd-mini/es/List/ListItem/index",
    "ant-white-space": "antd-mini/es/WhiteSpace/index"
  }
}
```
