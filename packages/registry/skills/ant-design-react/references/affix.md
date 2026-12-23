---
skill: ant-design-react
title: Affix
category: 通用与布局
names: [Affix]
summary: 吸顶容器，让工具栏或操作区在页面滚动时固定在视口指定位置
---

# `Affix`

> 返回目录：[index.md](../index.md)

## 用途
让某个元素在滚动到指定位置后固定在视口中，例如列表的筛选栏、详情页的操作条。视觉上元素先随页面滚动，到达阈值后停住，滚回时恢复原位。

## 何时使用 / 何时不用
- 用：长列表的筛选/操作栏需要常驻可见。
- 用：详情页需要固定保存按钮。
- 用：目录或侧边信息需要在阅读时保持可见。
- 不用：吸顶后仍会与内容重叠的复杂布局 → 用 `position: sticky` 更可控。
- 不用：整页只有一个短区块 → 不需要吸顶。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `offsetTop` | 距视口顶部多少开始吸附 | 有固定 Header 时设为 Header 高度 |
| `offsetBottom` | 距底部吸附 | 与 `offsetTop` 二选一 |
| `target` | 滚动容器获取函数 | 内容区自己滚动时必须指定 |
| `onChange(affixed)` | 吸附状态变化 | 用于切换阴影/背景色 |
| `useAffix` | 用 hook 读取吸附状态 | 需要自定义渲染时使用 |

## 使用规范
1. 具名导入 `import { Affix } from 'antd'`，`offsetTop` 必须与页面固定栏高度一致，否则会被遮住。
2. 滚动容器不是 `window` 时（如 `Layout.Content` 内滚动）必须传 `target`，否则永不吸附。
3. 吸顶元素宽度会变成内容宽度，出现横向跳动时给它显式宽度或外层占位。
4. 吸附后元素脱离文档流的部分不再占位，页面会出现跳动，必要时用占位 div 撑高。
5. 吸顶状态下要加背景与阴影（`onChange` 里切样式），否则内容会透过来糊在一起。
6. 移动端软键盘弹出会改变视口高度，吸顶元素可能错位，重要操作避免只依赖吸顶。

## 反例
```tsx
// 错误：内容区自己滚动却没传 target；吸顶后没有背景，滚动内容直接透出来
<Affix offsetTop={64}><Toolbar /></Affix>
```

## 示例
```tsx
import { Affix, Button, Space } from 'antd';
import { useState } from 'react';

export function StickyToolbar({ onSave }: { onSave: () => void }) {
  const [affixed, setAffixed] = useState(false);
  return (
    <Affix offsetTop={64} onChange={setAffixed}>
      <Space
        style={{
          width: '100%',
          padding: 12,
          background: '#fff',
          boxShadow: affixed ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
        }}
      >
        <Button type="primary" onClick={onSave}>保存</Button>
        <Button>导出</Button>
      </Space>
    </Affix>
  );
}
```
