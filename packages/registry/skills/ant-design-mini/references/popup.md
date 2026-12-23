---
skill: ant-design-mini
title: Popup
category: 反馈
names: [Popup]
summary: 自定义浮层容器，visible 与 onClose 受控、position 定方向，关闭需重置状态
---

# `Popup`

> Ant Design Mini（ant-design-mini）· 分类：反馈
> 返回目录：[index.md](../index.md)

## 用途

最常用的浮层容器：底部筛选面板、半屏详情、顶部下拉、左右抽屉。它负责蒙层、入场动画、方向定位与安全区，业务内容全部由插槽决定，`position` 决定从哪个方向滑入。

## 何时使用 / 何时不用

**用**
- 底部弹出筛选、规格选择、地址选择面板。
- 半屏展示详情/说明，保留底层页面上下文。
- 左右抽屉形式的快捷面板。

**不用**
- 简单二次确认：改用 `Dialog` 二次确认（`visible` + `footer` 按钮），或用原生 `my.confirm`。
- 大量动作选择：改用 `ActionSheet`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `visible` | 浮层显示，受控 | 必须配 `onClose` |
| `position` | `bottom` / `top` / `left` / `right` / `center` | 取值以安装版本为准 |
| `onClose` | 关闭回调（含蒙层点击） | 关闭时重置内部状态 |
| `showMask` | 是否显示蒙层 | 需要保留底层可操作时关掉 |
| `destroyOnClose` | 关闭是否销毁子节点 | 版本支持度不同，以安装版本为准 |

## 使用规范

1. `usingComponents` 写 `"ant-popup": "antd-mini/es/Popup/index"`，浮层内用到的组件在同页一并声明。
2. `visible` 必须受控并处理三条关闭路径（蒙层、关闭按钮、取消按钮），缺一处用户会被困在浮层里。
3. 浮层内状态要在关闭时重置：表单值、临时选择、滚动位置，否则"上次选的还在"。
4. 不要嵌套浮层确认框：需要二次确认时先关 `Popup`，再用受控 `Dialog`（`visible` + `footer` 按钮）或 `my.confirm` 弹确认，两层蒙层在部分机型上手势失灵。
5. 底部浮层内容自带安全区留白或内层追加 `SafeArea`，否则 iPhone 上最后一排按钮贴边。
6. 内容超过一屏时用内部 `scroll-view` 并给固定高度（如 `70vh`）；页面 `onUnload` 前置 false；两端动画时长与层级不同需回归。

## 反例

```xml
<!-- 错误：没有绑定 onClose，点蒙层没反应，用户只能杀页面 -->
<ant-popup visible="{{visible}}" position="bottom"><view>筛选</view></ant-popup>
```

```js
// 错误：关闭浮层不重置内部临时选择，下次打开还是上次的勾选
onClose() { this.setData({ visible: false }); }
```

## 示例

```xml
<!-- pages/goods/index.axml -->
<ant-popup visible="{{filterVisible}}" position="bottom" onClose="onFilterClose">
  <view class="filter-body">
    <scroll-view scroll-y class="filter-scroll">
      <ant-selector multiple options="{{brandOptions}}" value="{{brands}}" onChange="onBrandChange" />
    </scroll-view>
    <view class="filter-footer">
      <ant-button type="default" onTap="onReset">重置</ant-button>
      <ant-button type="primary" onTap="onConfirm">确定</ant-button>
    </view>
  </view>
</ant-popup>
```

```js
// pages/goods/index.js：打开以生效值初始化，关闭即回滚临时状态
Page({
  data: { filterVisible: false, brandOptions: [], brands: [], selectedBrands: [] },
  onOpenFilter() { this.setData({ filterVisible: true, brands: [...this.data.selectedBrands] }); },
  onBrandChange(value) { this.setData({ brands: value }); },
  onReset() { this.setData({ brands: [] }); },
  onConfirm() {
    this.setData({ selectedBrands: [...this.data.brands], filterVisible: false, pageNo: 1 });
    this.loadList();
  },
  onFilterClose() { this.setData({ filterVisible: false, brands: [...this.data.selectedBrands] }); },
});
```
