---
skill: antd-mobile
title: Collapse
category: 布局
names: [Collapse]
summary: 可折叠面板，用于筛选条件与 FAQ，accordion 控制是否单开
---

# `Collapse`

> 返回目录：[index.md](../index.md)

## 用途
把长内容按区块收起，用户点标题时展开对应内容，用于页面里大量非首要信息的收纳：筛选条件、常见问题、规则说明、多段详情。移动端首屏空间宝贵，折叠能显著降低初始滚动长度。配合 `accordion` 可保证同时只展开一块。

## 何时使用 / 何时不用
- 用：FAQ、协议条款、帮助说明等「需要时再看」的长文本。
- 用：筛选面板里多组条件（价格、品牌、规格），默认收起只露出标题。
- 用：详情页的多段说明性内容，一次只让用户看一段。
- 不用：内容本身是主要信息（商品标题、价格），折叠起来用户会漏看。
- 不用：面板内放长列表或 `InfiniteScroll`，折叠态仍然会渲染，白白消耗性能。
- 不用：只有展开 / 收起两种状态且内容是纯文本，改用 `Ellipsis` 更轻。
- 不用：桌面端 `antd` 的 `Collapse` 与本站同时出现在一个页面，交互与箭头方向不一致。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `activeKey` | 当前展开的面板 key 数组 | 受控时必须同时给 `onChange` |
| `defaultActiveKey` | 初始展开项 | 非受控场景使用，与 `activeKey` 不要同时给 |
| `accordion` | 是否手风琴（同时只展开一个） | 筛选场景建议开启，减少信息量 |
| `onChange` | 展开项变化回调 | 参数为 `string[]`，注意类型与 `activeKey` 一致 |
| `Collapse.Panel` `key` | 面板唯一标识 | 必填，不要用数组下标 |
| `Collapse.Panel` `title` | 面板标题 | 用短句概括内容，不要写「查看更多」 |
| `Collapse.Panel` `destroyOnClose` | 收起时销毁内容 | 面板内含重组件时开启 |
| `Collapse.Panel` `forceRender` | 始终渲染 | 慎重开启，会让折叠失去性能意义 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则展开动画的高度过渡与箭头旋转会失效。
2. 受控用法必须成对出现 `activeKey` + `onChange`，只给 `activeKey` 会导致面板点不开。
3. 面板内容会随首次展开挂载，折叠态在未开 `destroyOnClose` 时仍保留 DOM；内部含图表、长列表时务必开 `destroyOnClose`。
4. 不要嵌套 `Collapse`，两级折叠会让用户不知道哪一层在动，改用标题层级区分。
5. `key` 必须来自业务数据（如条件 id），用下标会导致筛选条件变化后面板展开错位。
6. 折叠面板内的可聚焦表单控件在收起后仍可能被读到，无障碍场景要给隐藏内容加 `aria-hidden`（以安装版本支持为准）。
7. 放在 `Popup` 内做筛选时，面板高度变化会引起弹层高度跳动，给 `Popup` 固定 `bodyStyle` 高度并让内容区独立滚动。

## 反例
```tsx
// 错误：只给 activeKey 不给 onChange，面板点了不展开；key 用下标导致筛选错位
<Collapse activeKey={['0']}>
  {filters.map((f, i) => <Collapse.Panel key={i} title={f.name}>{f.body}</Collapse.Panel>)}
</Collapse>
```

## 示例
```tsx
import { Collapse } from 'antd-mobile';
import { useState } from 'react';

const faq = [
  { id: 'refund', title: '如何申请退款？', body: '订单详情页点击「申请退款」，24 小时内审核。' },
  { id: 'invoice', title: '发票什么时候开出？', body: '确认收货后 3 个工作日内开出电子发票。' },
];

export function FaqPanel() {
  // 受控：activeKey 与 onChange 成对出现，手风琴只展开一个
  const [active, setActive] = useState<string[]>(['refund']);

  return (
    <Collapse accordion activeKey={active} onChange={setActive}>
      {faq.map((item) => (
        <Collapse.Panel key={item.id} title={item.title} destroyOnClose>
          {item.body}
        </Collapse.Panel>
      ))}
    </Collapse>
  );
}
```
