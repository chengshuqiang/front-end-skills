---
skill: ant-design-react
title: Dropdown
category: 导航
names: [Dropdown, Dropdown.Button]
summary: 下拉操作菜单，用于行内「更多」操作收纳与批量动作入口
---

# `Dropdown` / `Dropdown.Button`

> 返回目录：[index.md](../index.md)

## 用途
点击触发一组操作项的下拉菜单，例如表格行尾的「更多」、页面右上角的批量动作。视觉上是紧贴触发元素的白色浮层菜单，支持分隔线、图标与危险项。

## 何时使用 / 何时不用
- 用：操作项超过 3 个，平铺会占满工具栏。
- 用：次要/危险操作需要收起（删除、停用）。
- 用：需要主按钮 + 更多操作的组合（`Dropdown.Button`）。
- 不用：应用主导航 → 用 `Menu`。
- 不用：只有 1~2 个操作 → 直接放按钮。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `menu` | `{ items, onClick, selectable }` | items 每项必须有唯一 `key` |
| `menu.onClick({ key })` | 点击菜单项 | 用 `info.key` 分发，不要读 DOM |
| `trigger` | `hover` / `click` / `contextMenu` | 「更多」按钮用 `click` |
| `open` + `onOpenChange` | 受控显隐 | 受控后必须写回，否则关不掉 |
| `placement` | `bottomLeft` 等方位 | 行尾菜单建议 `bottomRight` |
| `Dropdown.Button` 的 `onClick` / `buttonsRender` | 主按钮与下拉的组合 | 主按钮点击与菜单项是两套回调 |

## 使用规范
1. 具名导入 `import { Dropdown } from 'antd'`，`menu.items` 里 `danger: true` 标记危险操作。
2. `menu.onClick` 用 `({ key })` 分发，每种动作一个 key，不要在 handler 里比较 DOM 文本。
3. 行内菜单在表格里建议 `trigger="click"`，`hover` 在快速滑过时会误触。
4. 危险操作仍需 `Popconfirm` 或 `Modal.confirm` 二次确认，菜单本身不做确认。
5. `items` 里用 `{ type: 'divider' }` 分组，把危险项放最后并用分隔线隔开。
6. 受控 `open` 时点击菜单项后要手动关闭，组件不会自动帮你置回 false。

## 反例
```tsx
// 错误：items 缺 key 导致点击拿不到标识；删除项没有二次确认也没标 danger
<Dropdown menu={{ items: [{ label: '删除' }] }}><a>更多</a></Dropdown>
```

## 示例
```tsx
import { Dropdown, type MenuProps } from 'antd';

export function RowActions({ id, onDelete, onEdit }: {
  id: string;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
}) {
  const items: MenuProps['items'] = [
    { key: 'edit', label: '编辑' }, { key: 'copy', label: '复制链接' },
    { type: 'divider' }, { key: 'delete', label: '删除', danger: true },
  ];

  const onClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'edit') onEdit(id);
    if (key === 'delete') onDelete(id);
  };

  return (
    <Dropdown menu={{ items, onClick }} trigger={['click']} placement="bottomRight">
      <a onClick={(e) => e.preventDefault()}>更多</a>
    </Dropdown>
  );
}
```
