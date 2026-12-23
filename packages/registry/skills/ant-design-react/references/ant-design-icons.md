---
skill: ant-design-react
title: 图标依赖 @ant-design/icons
category: hooks / 实例 API / 图标
names: [@ant-design/icons]
summary: 独立图标包的按需引入方式，统一图标尺寸、语义颜色与自定义图标封装
---

# `@ant-design/icons`

> 返回目录：[index.md](../index.md)

## 用途
antd 的图标是独立包，需要单独安装并从其中具名引入。视觉上图标是文字大小的矢量符号，颜色继承 `currentColor`，因此能被按钮、菜单与主题统一控制。

## 何时使用 / 何时不用
- 用：按钮、菜单、状态提示需要图标。
- 用：需要用 `createFromIconfontCN` 接入自有 iconfont。
- 用：需要双色图标（`TwoTone`）。
- 不用：需要插画级视觉 → 用图片资源。
- 不用：antd 组件内置的图标 → 直接用组件属性（如 `Input.Search` 自带图标）。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| 具名导入 | `import { PlusOutlined } from '@ant-design/icons'` | 禁止 `import * as`，会全量打包 |
| `style.fontSize` | 尺寸 | 契约 14/16/20 三档 |
| `style.color` | 颜色 | 默认继承父级 `currentColor` |
| `spin` | 旋转动画 | 仅加载类图标使用 |
| `rotate` | 旋转角度 | 方向箭头翻转常用 `180` |
| `createFromIconfontCN` | 生成自定义图标组件 | 返回组件，`scriptUrl` 指向 iconfont |

## 使用规范
1. 必须具名导入，`import * as Icons` 或整包引入会显著增大产物体积。
2. 尺寸通过 `fontSize` 控制，不要用 `width/height`，否则基线对齐会错乱。
3. 颜色继承 `currentColor`，需要语义色时用 `theme.useToken()` 的 `colorError` 等 token。
4. 可点击图标要包在 `Button type="text"` 中并加 `aria-label`，裸 `span` 无法键盘聚焦。
5. 自定义 brand 图标用 `createFromIconfontCN({ scriptUrl })`，不要手写内联 SVG 字符串。
6. 图标与文字之间的间距由 `Button` 的 `icon` 属性或 `Space size={4}` 处理，不要手写 margin。

## 反例
```tsx
// 错误：整包导入图标；用 width 控制尺寸导致与文字基线错位
import * as Icons from '@ant-design/icons';
<Icons.PlusOutlined style={{ width: 16 }} />
```

## 示例
```tsx
import { LoadingOutlined, PlusOutlined, createFromIconfontCN } from '@ant-design/icons';
import { Button, Space } from 'antd';

const BrandIcon = createFromIconfontCN({ scriptUrl: '//at.alicdn.com/t/c/font_xxx.js' });

export function IconUsage({ loading, onAdd }: { loading: boolean; onAdd: () => void }) {
  return (
    <Space size={4}>
      <Button type="primary" icon={<PlusOutlined />} onClick={onAdd}>新建</Button>
      <Button icon={<BrandIcon type="icon-brand" />}>品牌</Button>
      <LoadingOutlined spin={loading} style={{ fontSize: 16 }} aria-label="加载中" />
    </Space>
  );
}
```
