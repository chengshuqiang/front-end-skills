---
skill: antd-mobile
title: IndexBar
category: 导航
names: [IndexBar]
summary: 通讯录式字母索引导航，右侧索引条快速定位分组
---

# `IndexBar`

> 返回目录：[index.md](../index.md)

## 用途
把长列表按首字母或业务索引分组，右侧提供可拖动的索引条，点按或滑动即可跳到对应分组，并在中间弹出当前字母提示。典型场景是通讯录、城市选择、商品品牌索引。它解决「几百条数据靠滚动找太慢」的问题。

## 何时使用 / 何时不用
- 用：通讯录、好友列表、员工列表按拼音首字母分组。
- 用：城市 / 国家选择，按 A-Z 索引。
- 用：品牌、商品库按首字母索引。
- 不用：分组数量少于 5 组，索引条反而增加视觉噪音，改用 `List` 加 `header`。
- 不用：需要按条件筛选（价格、销量），改用 `Tabs` 或 `Selector`。
- 不用：数据在服务端分页且不按索引返回，索引跳转会失效，改用 `CapsuleTabs` + `InfiniteScroll`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `IndexBar.Panel` `index` | 分组索引字符（如 `A`） | 必须是单字符或短标识，过长会撑破右侧索引条 |
| `IndexBar.Panel` `title` | 分组标题 | 可与 `index` 不同，用于展示完整名称 |
| `sticky` | 分组标题是否吸顶 | 长分组建议开启，便于识别当前位置；`onSelect` 可配埋点 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则右侧索引条的定位与拖动反馈样式缺失。
2. 分组 `index` 必须唯一且有序（A-Z 或业务顺序），重复索引会导致跳转定位到第一个分组。
3. `IndexBar` 需要独立滚动容器，页面外层不要再套一层可滚动父级，否则索引条与内容滚动不同步。
4. 数据量大（500+）时不要一次性渲染所有分组内容，可按分组懒加载；索引跳转需要目标高度确定，懒加载要先用占位撑高。
5. 页面有固定 `NavBar` 时，滚动容器的 `top` 要避开标题栏高度，否则吸顶标题被遮。
6. 索引条宽度很窄（约 24px），不要在上面叠加其他可点击元素，误触率高。
7. 空分组（某些字母无数据）要么不渲染，要么置灰不可点，避免用户点了没反应。
8. 拖动索引条会触发页面滚动，此时要临时禁用内容的惯性滚动（`-webkit-overflow-scrolling`），否则定位会跳过头（以实际机型表现调试）。

## 反例
```tsx
// 错误：分组 index 重复，跳转永远定位到第一个；外层再套滚动容器导致不同步
<div style={{ overflow: 'auto' }}>
  <IndexBar>
    <IndexBar.Panel index="A" title="A">{listA}</IndexBar.Panel>
    <IndexBar.Panel index="A" title="另一个 A">{listA2}</IndexBar.Panel>
  </IndexBar>
</div>
```

## 示例
```tsx
import { IndexBar, List } from 'antd-mobile';

interface Contact { id: string; name: string }

// 按首字母分组，保证 index 唯一且有序
function groupByLetter(list: Contact[]) {
  return list
    .reduce<Record<string, Contact[]>>((acc, c) => {
      const letter = c.name[0].toUpperCase();
      (acc[letter] ??= []).push(c);
      return acc;
    }, {});
}

export function ContactBook({ contacts }: { contacts: Contact[] }) {
  const groups = groupByLetter(contacts);
  const letters = Object.keys(groups).sort();

  return (
    // IndexBar 自身作为滚动容器，外层不要再套一层
    <IndexBar sticky onSelect={(index) => track('index_jump', { index })}>
      {letters.map((letter) => (
        <IndexBar.Panel
          key={letter}
          index={letter}
          title={letter}
          brief={`${groups[letter].length} 人`}
        >
          <List>
            {groups[letter].map((c) => (
              <List.Item key={c.id} arrow>{c.name}</List.Item>
            ))}
          </List>
        </IndexBar.Panel>
      ))}
    </IndexBar>
  );
}
```
