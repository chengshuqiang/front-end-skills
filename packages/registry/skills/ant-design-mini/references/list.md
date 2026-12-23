---
skill: ant-design-mini
title: List
category: 布局
names: [List]
summary: 列表容器与 ListItem 行组合，用 title/brief/thumb/arrow 表达信息层级
---

# `List`

> Ant Design Mini（ant-design-mini）· 分类：布局
> 返回目录：[index.md](../index.md)

## 用途

最常见的纵向列表骨架：`List` 负责容器与分隔线，`ListItem` 承载单行信息（主标题、副标题、缩略图、右侧箭头与扩展区）。用固定层级替代每页自写列表，保证行高与点击态一致。

## 何时使用 / 何时不用

**用**
- 设置页、个人中心、订单列表等以"行"为单位的页面。
- 每行结构一致（左标题 + 右值 + 箭头）。
- 需要在行右侧放开关、标签、金额（`extra` 插槽）。

**不用**
- 卡片式商品流（图文混排、多列）：改用自定义网格或 `Grid`。
- 上千条数据：改用回收方案或分页虚拟化。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `ListItem.title` | 行主标题 | 单行截断，长文案放 `brief` |
| `ListItem.brief` | 副标题/说明 | 建议 ≤ 2 行 |
| `ListItem.thumb` | 左侧缩略图 | 固定尺寸，勿传原图 |
| `ListItem.arrow` | 右侧箭头 | 有箭头必须可点击进入 |
| `onTap` | 行点击回调 | 用 `data-*` 定位具体行 |
| `custom-class` | 业务类名 | 需 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 必须同时声明 `List` 与 `"ant-list-item": "antd-mini/es/List/ListItem/index"`，只声明 `List` 会导致行不渲染。
2. `arrow` 与点击行为必须成对：有箭头不可点属交互欺骗，可点没箭头用户发现不了入口。
3. 行点击用 `e.currentTarget.dataset.index` 定位；`extra` 插槽内的元素要 `catchTap` 阻止冒泡。
4. 数据增量更新用路径写法 `this.setData({ 'list[3].status': 'paid' })`，禁止整表回写导致长列表重排。
5. 超过 100 条必须分页或改用回收组件；行内不要堆多个按钮，操作收进 `SwipeAction`。
6. `thumb` 固定尺寸并开懒加载；两端默认行高与分隔线缩进不同，改行高走 `custom-class` 并双端回归。

## 反例

```json
// 错误：只声明 List 没声明 ListItem，页面里的行不渲染
{ "usingComponents": { "ant-list": "antd-mini/es/List/index" } }
```

```js
// 错误：单个状态变化整表回写，100 条列表整体重排
this.setData({ list: this.data.list.map((it) => ({ ...it, status: 'paid' })) });
```

## 示例

```xml
<!-- pages/order-list/index.axml -->
<ant-list>
  <ant-list-item a:for="{{list}}" a:key="id" title="{{item.title}}" brief="{{item.brief}}"
    thumb="{{item.thumb}}" arrow data-index="{{index}}" onTap="onItemTap">
    <view slot="extra" class="status">{{item.statusText}}</view>
  </ant-list-item>
</ant-list>
```

```js
// pages/order-list/index.js：局部路径更新单行状态
Page({
  data: { list: [] },
  onItemTap(e) {
    const index = e.currentTarget.dataset.index;
    my.navigateTo({ url: `/pages/order-detail/index?id=${this.data.list[index].id}` });
  },
  onPaid(index) { this.setData({ [`list[${index}].statusText`]: '已支付' }); },
});
```
