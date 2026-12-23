---
skill: ant-design-mini
title: SwipeAction
category: 反馈
names: [SwipeAction]
summary: 列表行左右滑动操作，每侧限一到两个动作，删除类操作必须二次确认
---

# `SwipeAction`

> Ant Design Mini（ant-design-mini）· 分类：反馈
> 返回目录：[index.md](../index.md)

## 用途

给列表行附加滑动唤出的操作：消息列表左滑"删除/标为已读"、购物车右滑"移入收藏"。它把低频操作藏起来，让列表保持干净，同时保留可发现性。

## 何时使用 / 何时不用

**用**
- 消息/通知列表的删除、置顶、标记已读。
- 购物车行的移入收藏、删除。
- 低频操作为主、每行 1~2 个动作的列表。

**不用**
- 操作是主要目的（"去支付""查看详情"）：用常驻按钮或整行点击。
- 页面本身有横向滑动（轮播、横滑卡片）：改用行内"更多"入口。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| 动作配置 | 左/右滑动作数组（文案、颜色） | 字段名（`leftActions`/`rightButtons` 等）以安装版本为准 |
| `onAction` / `onButtonTap` | 动作点击回调 | 参数含动作项与行标识 |
| `disabled` | 禁用滑动 | 单行禁用需版本支持 |
| 默认插槽 | 被包裹的列表行 | 通常为 `ListItem` 或自定义行 |

## 使用规范

1. `usingComponents` 写 `"ant-swipe-action": "antd-mini/es/SwipeAction/index"`，与 `ant-list` / `ant-list-item` 同页声明。
2. 每侧动作不超过 2 个：动作越多单个按钮越窄，误触率显著上升。
3. 删除类动作必须二次确认，滑动删除的误触率远高于普通按钮。
4. 动作文案 2~3 字（"删除""置顶""已读"），按风险配色：删除红、次要操作描边。
5. 执行动作后收起滑动并更新数据（局部路径更新单行），保持一次只有一行展开。
6. 横滑区域不要嵌套 `SwipeAction`；微信端 `antd-mini` 为 beta，事件写 `bindbuttontap`，手势阻尼与回弹两端不同，灵敏度必须真机对比，模拟器无法验证手感。

## 反例

```xml
<!-- 错误：左滑动作 4 个，按钮被压到极窄，几乎无法准确点击 -->
<ant-swipe-action rightButtons="{{[{text:'置顶'},{text:'已读'},{text:'归档'},{text:'删除'}]}}" />
```

## 示例

```xml
<!-- pages/message/index.axml -->
<ant-list>
  <ant-swipe-action a:for="{{list}}" a:key="id" rightButtons="{{buttons}}"
    data-id="{{item.id}}" onButtonTap="onButtonTap">
    <ant-list-item title="{{item.title}}" brief="{{item.brief}}" />
  </ant-swipe-action>
</ant-list>
```

```js
// pages/message/index.js：删除二次确认 + 局部更新
Page({
  data: {
    list: [],
    buttons: [{ text: '已读', color: 'blue' }, { text: '删除', color: 'red' }],
  },
  onButtonTap(e) {
    const id = e.currentTarget.dataset.id;
    const index = this.data.list.findIndex((it) => it.id === id);
    const text = e.text;                           // 动作文案字段以安装版本为准
    if (text === '删除') {
      // 滑动删除误触率高，必须二次确认（原生确认框，不引入受控 Dialog）
      my.confirm({
        title: '删除消息',
        content: '删除后不可恢复',
        confirmButtonText: '删除',
        success: (res) => { if (res.confirm) this.remove(id); },
      });
      return;
    }
    this.setData({ [`list[${index}].unread`]: false });   // 局部路径更新
  },
  remove(id) {
    my.request({ url: `/api/message/${id}`, method: 'DELETE' })
      .then(() => this.setData({ list: this.data.list.filter((it) => it.id !== id) }))
      .catch(() => my.showToast({ content: '删除失败，请重试', duration: 2000 }));
  },
});
```
