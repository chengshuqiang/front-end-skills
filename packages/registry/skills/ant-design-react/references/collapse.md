---
skill: ant-design-react
title: Collapse
category: 数据展示
names: [Collapse]
summary: 可折叠的面板分组，用于 FAQ、筛选条件与详情信息的按需展开
---

# `Collapse`

> 返回目录：[index.md](../index.md)

## 用途
把长内容拆成若干可折叠面板，例如 FAQ、高级筛选、配置分组。视觉上是带标题行与箭头的区块，展开后显示内容，支持手风琴（同时只开一个）。

## 何时使用 / 何时不用
- 用：内容长但多数时候只需看一部分（FAQ、高级设置）。
- 用：需要在同一区域收纳多组配置。
- 用：移动端要把次要信息折叠起来。
- 不用：内容都重要且需同时对比 → 直接用 `Divider` 分区。
- 不用：切换的是并列视图面板 → 用 `Tabs`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | `{ key, label, children }[]` | v5 推荐写法，替代 `Collapse.Panel` |
| `activeKey` + `onChange` | 受控展开项，数组或字符串 | `accordion` 时是字符串，不是数组 |
| `accordion` | 手风琴，同时只展开一个 | 开启后 `activeKey` 类型变化 |
| `ghost` | 无背景无边框 | 嵌在卡片里时用，避免双层描边 |
| `destroyOnHidden` | 收起即销毁内容 | 旧名为 `destroyInactivePanel` |
| `expandIconPosition` | 箭头位置 `start` / `end` | 默认 `start` |

## 使用规范
1. 具名导入 `import { Collapse } from 'antd'`，优先用 `items` 数据驱动，少手写 Panel。
2. `activeKey` 受控后必须在 `onChange` 里写回，否则展开点了没反应。
3. `accordion` 模式下 `activeKey` 是单个字符串，按数组写会永远只开一项或全不开。
4. 面板内有表单/图表时开 `destroyOnHidden`，避免隐藏状态下仍在请求或计算。
5. 默认展开第一项要确认内容不长，默认全展开等于没有折叠。
6. 折叠面板里的 `label` 只放一行文案，复杂表头（带操作按钮）要阻止点击冒泡到标题。

## 反例
```tsx
// 错误：accordion 模式下仍给数组 activeKey；收起后表单仍在后台请求
<Collapse accordion activeKey={['a', 'b']} items={items} />
```

## 示例
```tsx
import { Collapse } from 'antd';
import { useState } from 'react';

export function AdvancedFilter({ children }: { children: React.ReactNode }) {
  const [keys, setKeys] = useState<string[]>([]);
  return (
    <Collapse
      ghost
      activeKey={keys}
      destroyOnHidden
      onChange={(next) => setKeys(next as string[])}
      items={[
        { key: 'filter', label: '高级筛选', children },
        { key: 'help', label: '筛选说明', children: <p>多条件之间为「且」关系。</p> },
      ]}
    />
  );
}
```
