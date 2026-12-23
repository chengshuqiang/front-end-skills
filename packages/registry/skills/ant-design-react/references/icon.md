---
skill: ant-design-react
title: Icon
category: 通用与布局
names: [Icon]
summary: 图标使用规范，涵盖具名导入、尺寸与语义着色方式
---

# `Icon`

> 返回目录：[index.md](../index.md)

## 用途
在按钮、菜单、状态提示中使用矢量图标。视觉上是与文字基线对齐的符号，尺寸跟随 `font-size`，颜色跟随 `currentColor`，因此能被父级样式与主题统一控制。

## 何时使用 / 何时不用
- 用：按钮/菜单需要图形化表达（新建、删除、设置）。
- 用：状态提示需要语义图标（成功、警告）。
- 用：需要自定义品牌图标（`createFromIconfontCN`）。
- 不用：图标没有明确含义、需要自解释 → 直接写文字。
- 不用：需要插画级视觉 → 用图片或 SVG 资源。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| 具名导入 | `import { PlusOutlined } from '@ant-design/icons'` | 必须具名，禁止整包导入 |
| `style.fontSize` | 图标尺寸 | 用 `font-size` 而非 `width` |
| `style.color` | 图标颜色 | 默认继承 `currentColor`，优先用 token |
| `spin` | 旋转动画 | 加载类图标才用，静态场景不要开 |
| `rotate` | 旋转角度 | 用于方向指示（箭头翻转） |
| `twoTone` 图标 | 双色图标 | `twoToneColor` 只接受一个主色 |

## 使用规范
1. 一律具名导入，`import * as Icons from '@ant-design/icons'` 会把所有图标打进产物体积。
2. 图标尺寸用 `fontSize` 设置，配合 14/16/20 三档，全站不要出现十几个尺寸。
3. 颜色交给 `currentColor` 继承或用 `theme.useToken()` 的值，不要写死十六进制。
4. 可点击的图标必须包在 `Button type="text"` 里并加 `aria-label`，裸 `<span onClick>` 不可聚焦。
5. 纯图标按钮在视觉上要配 `Tooltip`，否则用户无法确认含义。
6. 自定义品牌图标用 `createFromIconfontCN({ scriptUrl })`，不要手写 SVG 字符串进 JSX。

## 反例
```tsx
// 错误：整包导入图标导致体积暴涨；用 span + onClick 当按钮，键盘无法操作
import * as Icons from '@ant-design/icons';
<span onClick={remove}><Icons.DeleteOutlined /></span>
```

## 示例
```tsx
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Space, Tooltip } from 'antd';

export function IconActions({ onAdd, onRemove }: { onAdd: () => void; onRemove: () => void }) {
  return (
    <Space>
      <Button type="primary" icon={<PlusOutlined />} onClick={onAdd}>新建</Button>
      <Tooltip title="删除">
        <Button type="text" danger aria-label="删除" icon={<DeleteOutlined />} onClick={onRemove} />
      </Tooltip>
    </Space>
  );
}
```
