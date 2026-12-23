---
skill: antd-mobile
title: FloatingBubble
category: 反馈
names: [FloatingBubble]
summary: 可拖动的悬浮球，axis 限制拖动方向并需避开底栏与主按钮
---

# `FloatingBubble`

> 返回目录：[index.md](../index.md)

## 用途
页面上可自由拖动的悬浮按钮，用于客服入口、回到顶部、快捷下单等需要常驻但不应占据固定版位的操作。用户拖动后位置会保留（可受控），松手可按磁吸规则贴边。它解决「运营入口必须一直可见，但又不能挡住内容」的诉求。

## 何时使用 / 何时不用
- 用：客服 / 在线咨询入口，需要常驻且可移动。
- 用：长列表的「回到顶部」快捷按钮。
- 用：需要用户自定义位置的快捷操作。
- 不用：普通页面操作按钮，放在正常布局流里即可，悬浮球会遮挡内容。
- 不用：同屏已有 `TabBar` 与固定底栏，再叠悬浮球会让底部区域拥挤，改用底栏内的入口。
- 不用：需要多个快捷入口，改用 `ActionSheet` 或 `Grid`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `axis` | `x` / `y` / `xy` / `lock` | 默认 `y`；只允许竖向拖动可避免遮挡内容 |
| `magnetic` | 磁吸方向 `x` / `y` | 松手后吸附到边缘，减少遮挡 |
| `offset` | 受控位置 `{ x, y }` | 需要持久化位置时使用 |
| `defaultOffset` | 初始位置 | 结合屏幕尺寸计算，避免初始就压住主按钮 |
| `onOffsetChange` | 位置变化回调 | 用于持久化用户拖动后的位置 |
| `children` | 悬浮球内容 | 图标或短文案，尺寸不宜过大 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则悬浮球的定位与拖动手势样式不生效，会出现在文档流里。
2. 必须避开底部 `TabBar` 与固定操作栏：初始位置与拖动边界都要减去底栏高度与安全区，否则会盖住「立即购买」。
3. 同屏只允许一个悬浮球，多个悬浮球会互相遮挡且用户无法区分优先级。
4. 拖动结束后落点要在屏幕内（组件会约束），但业务侧仍要检查与关键按钮的间距，必要时自动避让。
5. 悬浮球会拦截触摸事件，放在长列表上方时要保证不覆盖可滑动区域的关键位置（如列表右侧的滑动操作）。
6. 位置持久化要按页面区分 key，不同页面共用一个坐标会跑到奇怪的位置。
7. 悬浮球内的图标要有可访问名称（`aria-label`），纯图形按钮对读屏用户不可用。
8. 键盘弹起时悬浮球会被顶起或遮挡输入框，输入页应临时隐藏悬浮球。

## 反例
```tsx
// 错误：初始位置压住底部主按钮；同屏放了两个悬浮球
<>
  <FloatingBubble defaultOffset={{ x: 300, y: 700 }}>客服</FloatingBubble>
  <FloatingBubble defaultOffset={{ x: 300, y: 600 }}>回到顶部</FloatingBubble>
</>
```

## 示例
```tsx
import { FloatingBubble } from 'antd-mobile';
import { CustomerServiceOutline } from 'antd-mobile-icons';
import { useState } from 'react';

const STORAGE_KEY = 'bubble-offset-service';

export function ServiceBubble() {
  const [offset, setOffset] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as { x: number; y: number };
    // 初始位置避开底部 TabBar（50px）与安全区
    return { x: window.innerWidth - 64, y: window.innerHeight - 160 };
  });

  return (
    <FloatingBubble
      axis="y"                      // 只允许竖向拖动，减少遮挡
      magnetic="x"                  // 松手吸附边缘
      offset={offset}
      onOffsetChange={(next) => {
        setOffset(next);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }}
      style={{ '--initial-position-bottom': '120px', '--initial-position-right': '16px' }}
    >
      <CustomerServiceOutline fontSize={24} aria-label="在线客服" />
    </FloatingBubble>
  );
}
```
