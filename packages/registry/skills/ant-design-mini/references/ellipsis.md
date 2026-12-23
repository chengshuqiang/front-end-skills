---
skill: ant-design-mini
title: Ellipsis
category: 数据展示
names: [Ellipsis]
summary: 多行文本截断组件，按行数折叠并提供展开收起，不与 CSS 行数截断混用
---

# `Ellipsis`

> Ant Design Mini（ant-design-mini）· 分类：数据展示
> 返回目录：[index.md](../index.md)

## 用途

对长文本按行数截断并提供"展开/收起"：商品简介、用户评价、协议摘要。相比纯 CSS 的 `-webkit-line-clamp`，它能判断是否真的溢出，避免"文字很短却显示展开"。

## 何时使用 / 何时不用

**用**
- 评价内容、卖点、公告正文需要限制默认行数。
- 需要"展开全文"且要判断是否真的溢出。
- 列表卡片内文案行数需统一，保证卡片高度一致。

**不用**
- 单行截断（标题、名称）：直接用 CSS `text-overflow: ellipsis` 更轻。
- 富文本且含图片/表格：改用条件渲染 + 独立详情页。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `rows` | 折叠时显示的行数 | 常用 2/3，属性名以安装版本为准 |
| `expandText` | 展开按钮文案 | 默认"展开" |
| `collapseText` | 收起按钮文案 | 默认"收起" |
| `defaultExpanded` | 是否默认展开 | 以安装版本为准 |
| 默认插槽 | 被截断的文本 | 只放纯文本，避免块级元素 |

## 使用规范

1. `usingComponents` 写 `"ant-ellipsis": "antd-mini/es/Ellipsis/index"`，列表里使用时随页面分包引入。
2. 不要同时给这段文本写 CSS 的 `-webkit-line-clamp`，两套截断叠加会让行数计算错乱、展开后仍被裁。
3. 插槽内只放纯文本：混入 `view`/`image` 后行数测量不准，出现"展开后没变化"。
4. 文本异步加载时用 `a:if` 控制，等数据到位再渲染；否则按空文本测量，永远不显示展开按钮。
5. 列表逐项展开状态按索引维护（如 `expandedMap`），用一个全局布尔会一点全展开。
6. 行数固定为 2 时显式设置行高，两端默认行高不同；中文与英文混排截断位置不同，验证要用真实长文本。

## 反例

```css
/* 错误：Ellipsis 之外又写了 CSS 行数截断，展开后文字仍被裁掉 */
.desc { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
```

```js
// 错误：列表共用一个展开开关，点一条全部展开
this.setData({ expanded: true });
```

## 示例

```xml
<!-- pages/comment/index.axml -->
<view a:for="{{comments}}" a:key="id" class="comment">
  <text class="author">{{item.author}}</text>
  <ant-ellipsis a:if="{{item.content}}" rows="{{2}}" expandText="展开" collapseText="收起">
    {{item.content}}
  </ant-ellipsis>
</view>
```

```js
// pages/comment/index.js：文本到位后再渲染，避免测量失败
Page({
  data: { comments: [] },
  async onLoad() {
    const res = await my.request({ url: '/api/comment/list' });
    // 只更新一次，保证 Ellipsis 拿到的是完整文本
    this.setData({ comments: (res.data.list || []).filter((it) => !!it.content) });
  },
});
```
