---
skill: antd-mobile
title: Ellipsis
category: 布局
names: [Ellipsis]
summary: 多行文本按行数截断并支持展开收起，替代 CSS 行数裁剪
---

# `Ellipsis`

> 返回目录：[index.md](../index.md)

## 用途
在固定行数内展示长文本，超出部分用省略号收尾，并提供「展开 / 收起」操作。相比 CSS 的 `-webkit-line-clamp`，它能准确判断是否真的溢出（决定是否显示展开按钮），并支持中间省略（保留首尾）。常用于商品描述、评论内容、消息摘要。

## 何时使用 / 何时不用
- 用：列表里的多行描述，最多显示 2~3 行，点击可展开查看全文。
- 用：需要中间省略保留末尾信息的场景（文件名、路径），`direction="middle"`。
- 用：溢出时才显示「展开」，避免无溢出也出现按钮。
- 不用：单行文本截断，直接给容器 `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` 更轻。
- 不用：富文本含图片、表格的内容，截断会切坏结构，改用「查看全文」跳详情页。
- 不用：与 CSS `line-clamp` 同时作用于同一段文本，两者会互相覆盖导致行数错乱。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `rows` | 收起时显示行数 | 移动端推荐 2~3 行，超过 3 行不如直接跳详情 |
| `direction` | `start` / `end` / `middle` | 默认 `end`；文件路径类用 `middle` |
| `expandText` | 展开按钮文案 | 传空字符串可隐藏按钮 |
| `collapseText` | 收起按钮文案 | 与 `expandText` 成对配置 |
| `defaultExpanded` | 初始是否展开 | 详情页默认展开，列表默认收起 |
| `onContentClick` | 内容点击 | 需要在点击文字时展开或跳转时使用 |
| `stopPropagation` | 是否阻止冒泡 | 文本在可点击行内时必须开启，否则会触发父级跳转 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则行高与展开按钮的排版会错位。
2. `Ellipsis` 需要容器有确定宽度才能测量溢出，父级不要用 `display: contents` 或未定宽的 `flex` 子项。
3. 文本在 `List.Item` 这类可点击行内时开 `stopPropagation`，否则点「展开」会同时触发整行跳转。
4. 字体加载完成前测量会导致溢出判断错误，Web 字体场景要在 `document.fonts.ready` 之后再渲染依赖溢出的 UI。
5. 浏览器缩放或横竖屏切换需要重新测量，避免展开态行高计算残留；容器宽度变化时组件内部会重算，但不要手动缓存行数。
6. `rows` 与实际可用宽度强相关，不要在不同屏幕宽度下动态改 `rows`，会引发内容跳动。
7. 展开 / 收起会改变列表项高度，虚拟列表场景要通知列表重新测量（`InfiniteScroll` 之外的虚拟列表尤其注意）。

## 反例
```tsx
// 错误：与 CSS line-clamp 混用；行内没有阻止冒泡，点展开直接跳到详情页
<div style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
  <Ellipsis rows={2} expandText="展开">{text}</Ellipsis>
</div>
```

## 示例
```tsx
import { Ellipsis, List } from 'antd-mobile';

interface Review { id: string; user: string; content: string }

export function ReviewList({ reviews }: { reviews: Review[] }) {
  return (
    <List>
      {reviews.map((item) => (
        <List.Item key={item.id} description={item.user}>
          {/* 行内可点击，展开按钮必须阻止冒泡 */}
          <Ellipsis
            rows={2}
            expandText="展开"
            collapseText="收起"
            stopPropagation
            content={item.content}
          />
        </List.Item>
      ))}
    </List>
  );
}
```
