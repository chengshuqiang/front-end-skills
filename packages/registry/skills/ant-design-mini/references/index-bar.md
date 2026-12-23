---
skill: ant-design-mini
title: IndexBar
category: 数据展示
names: [IndexBar]
summary: 字母或首字索引栏，用于通讯录与城市选择，分组过少时直接改用 List
---

# `IndexBar`

> Ant Design Mini（ant-design-mini）· 分类：数据展示
> 返回目录：[index.md](../index.md)

## 用途

长列表的快速定位：右侧字母索引条，点击或滑动到某字母即跳到对应分组。适用于通讯录、城市列表、品牌列表这类天然带首字母分组的数据。

## 何时使用 / 何时不用

**用**
- 联系人按拼音首字母分组，条目 50 条以上。
- 城市列表按 A~Z 分组（含"热门城市"）。
- 品牌/门店列表需要快速跳到某字母段。

**不用**
- 分组只有 2~3 组或条目少于 20：直接用 `List` 分组展示更清晰。
- 数据没有天然字母维度（订单、消息）：改用 `Tabs` 或筛选。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| 分组数据 | 按字母分组的数组 | 结构（`label`/`items`）随版本不同 |
| `onSelect` | 点击索引项回调 | 参数为索引字符 |
| 滚动容器 | 与页面滚动或 `scroll-view` 配合 | 跳转依赖锚点定位 |
| `custom-class` | 业务类名 | 需 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-index-bar": "antd-mini/es/IndexBar/index"`，与其分组列表同页声明。
2. 数据要本地按首字母排序并分组，组件只负责展示与定位；顺序错乱时索引与内容会错位。
3. 索引条固定右侧且不遮挡内容：列表右侧留出等宽 `padding-right`，否则最后一字被压住。
4. 分组标题要设置稳定高度，锚点定位才不偏移到标题下方。
5. 空分组（没有 X 开头的城市）不要出现在索引里，否则点了没反应。
6. 超过 500 条配分页或回收列表；索引字母不宜超过 27 个；两端索引条滑动事件不同，连续滑动定位必须真机验证。

## 反例

```js
// 错误：直接使用接口顺序，没按首字母排序，索引跳转与内容对不上
this.setData({ groups: res.data.list });
```

## 示例

```xml
<!-- pages/city/index.axml -->
<view class="city-page">
  <ant-search-bar value="{{keyword}}" onChange="onKeywordChange" onSearch="onSearch" />
  <view class="list">
    <view a:for="{{groups}}" a:key="label" class="group">
      <view class="group-title" id="group-{{item.label}}">{{item.label}}</view>
      <ant-list><ant-list-item a:for="{{item.items}}" a:key="id" title="{{item.name}}" arrow /></ant-list>
    </view>
  </view>
  <ant-index-bar onSelect="onIndexSelect" custom-class="index-bar" />
</view>
```

```js
// pages/city/index.js：本地排序分组，空分组不展示
Page({
  data: { groups: [], keyword: '' },
  async onLoad() {
    const res = await my.request({ url: '/api/city/list' });
    const map = {};
    res.data.list.forEach((c) => {
      const letter = (c.pinyin || '#')[0].toUpperCase();
      if (!/^[A-Z]$/.test(letter)) return;
      (map[letter] = map[letter] || []).push(c);
    });
    this.setData({ groups: Object.keys(map).sort().map((label) => ({ label, items: map[label] })) });
  },
  onIndexSelect(label) {
    my.createSelectorQuery().select(`#group-${label}`).boundingClientRect().exec((rect) => {
      my.pageScrollTo({ scrollTop: rect[0].top - 44 });
    });
  },
});
```
