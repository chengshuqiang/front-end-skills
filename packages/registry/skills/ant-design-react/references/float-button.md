---
skill: ant-design-react
title: FloatButton
category: 通用与布局
names: [FloatButton, FloatButton.BackTop]
summary: 悬浮操作按钮，用于全局入口（帮助、回到顶部、快捷新建）的固定浮层
---

# `FloatButton` / `FloatButton.BackTop`

> 返回目录：[index.md](../index.md)

## 用途
在页面右下角固定一个圆形操作入口，例如帮助中心、在线客服、回到顶部。视觉上是浮在内容之上的圆钮，可展开成一列子按钮或带描述文字。

## 何时使用 / 何时不用
- 用：全局常驻的辅助入口（帮助、客服）。
- 用：长页面需要「回到顶部」。
- 用：需要一个跨页面可见的新建入口。
- 不用：普通操作按钮 → 用 `Button`。
- 不用：需要持续展示状态 → 用固定的侧边栏或 `Badge`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `type` | `default` / `primary` | 主入口用 `primary`，一个页面只放一个 |
| `icon` / `description` | 图标与文字说明 | 带描述的按钮变成胶囊形 |
| `tooltip` | 悬浮提示 | 纯图标按钮建议配 |
| `href` / `onClick` | 跳转或点击回调 | 二选一，跳转用 `href` |
| `FloatButton.Group` | 子按钮分组 | 需要 `trigger="click"` 才适合移动端 |
| `BackTop` 的 `target` | 滚动容器获取函数 | 内容区滚动时必须指定 |

## 使用规范
1. 具名导入 `import { FloatButton } from 'antd'`，回到顶部用 `FloatButton.BackTop` 属性访问。
2. 一个页面最多 2~3 个悬浮入口，多了会遮挡内容且难以取舍。
3. 内容区容器给 `padding-bottom`，否则最后一行会被悬浮按钮挡住。
4. 分组按钮用 `trigger="click"`，移动端没有 hover，`hover` 展开点不开。
5. `BackTop` 在自定义滚动容器里必须传 `target`，否则点了没反应。
6. 浮层的 `zIndex` 低于 `Modal`/`Drawer`，弹窗打开时不要让它浮在弹窗之上。

## 反例
```tsx
// 错误：内容区自己滚动却没给 BackTop 传 target；同页放了 5 个悬浮按钮互相遮挡
<FloatButton.BackTop />
```

## 示例
```tsx
import { CustomerServiceOutlined, PlusOutlined } from '@ant-design/icons';
import { FloatButton } from 'antd';

export function PageFloatActions({ onHelp, onCreate }: {
  onHelp: () => void;
  onCreate: () => void;
}) {
  return (
    <>
      <FloatButton.Group trigger="click" type="primary" icon={<PlusOutlined />} tooltip="快捷操作">
        <FloatButton icon={<CustomerServiceOutlined />} tooltip="联系客服" onClick={onHelp} />
        <FloatButton description="新建工单" onClick={onCreate} style={{ width: 96 }} />
      </FloatButton.Group>
      <FloatButton.BackTop visibilityHeight={400} tooltip="回到顶部" />
    </>
  );
}
```
