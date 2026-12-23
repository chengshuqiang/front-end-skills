---
skill: ant-design-mini
title: Skeleton
category: 数据展示
names: [Skeleton]
summary: 首屏与列表加载骨架占位，结构与真实内容一致，加载完成必须切换真实内容
---

# `Skeleton`

> Ant Design Mini（ant-design-mini）· 分类：数据展示
> 返回目录：[index.md](../index.md)

## 用途

在数据返回前用灰块占位，模拟真实内容结构（标题、图片、段落），减少"白屏 → 内容突然出现"的跳动，让首屏感知更快。

## 何时使用 / 何时不用

**用**
- 首屏接口耗时较长（> 300ms）且结构固定（卡片、列表行）。
- 切换 tab、下拉刷新需要保持版面稳定。
- 图文混排页面（详情、文章）的加载占位。

**不用**
- 接口很快（本地/缓存）的场景：骨架一闪而过更晃眼。
- 局部按钮的加载态：用 `Button` 的 `loading`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `loading` | 是否展示骨架 | 加载完成必须置 false |
| `animate` | 是否播放闪烁动画 | 低端机可关闭以减少重绘 |
| `title` / 行数 | 骨架结构开关与行数 | 字段名以安装版本为准 |
| `avatar` | 是否展示圆形头像占位 | 与真实行结构保持一致 |

## 使用规范

1. `usingComponents` 写 `"ant-skeleton": "antd-mini/es/Skeleton/index"`，与列表页同包声明。
2. 骨架结构与真实内容一致（行高、图片位、行数），差异过大会在切换瞬间明显跳动。
3. 骨架数量与首屏真实条数接近（3~5 条），只放 1 条会让用户以为列表很短。
4. 加载完成必须切换到真实内容：用 `a:if` / `a:else` 互斥，别让骨架与内容同时显示。
5. 空数据时不要继续显示骨架：加载完成且列表为空要立即切 `Empty`。
6. `loading` 必须在 `finally` 复位，异常时也要关掉骨架；分页追加只在首次加载显示整屏骨架；两端闪烁频率与深色模式对比度不同需确认。

## 反例

```xml
<!-- 错误：骨架与真实内容同时渲染，页面视觉重复 -->
<ant-skeleton loading="{{true}}" />
<ant-list items="{{list}}" />
```

## 示例

```xml
<!-- pages/goods/index.axml -->
<block a:if="{{loading}}">
  <ant-skeleton loading="{{true}}" animate title rows="{{3}}" />
  <ant-skeleton loading="{{true}}" animate title rows="{{3}}" />
</block>
<block a:elif="{{list.length === 0}}">
  <ant-empty title="暂无商品" description="换个筛选条件试试" />
</block>
<ant-list a:else items="{{list}}" />
```

```js
// pages/goods/index.js：finally 复位，空数据切空态
Page({
  data: { loading: true, list: [] },
  onLoad() { this.loadList(); },
  async loadList() {
    try {
      const res = await my.request({ url: '/api/goods/list' });
      this.setData({ list: res.data.list || [] });
    } catch (e) {
      this.setData({ list: [] });
      my.showToast({ content: '加载失败，请稍后重试', duration: 2000 });
    } finally {
      this.setData({ loading: false });   // 无论成功失败都关闭骨架
    }
  },
});
```
