---
skill: antd-mobile
title: Mask
category: 反馈
names: [Mask]
summary: 独立遮罩层，用于引导页与自定义浮层的背景覆盖
---

# `Mask`

> 返回目录：[index.md](../index.md)

## 用途
一层可控制颜色与透明度的覆盖层，用于需要自定义浮层但不想使用 `Popup` 的场景，例如新手引导的高亮挖空、自定义定位的浮层背景。它只负责「盖住页面并拦截点击」，不提供内容容器与动画。大多数场景应由 `Popup` / `Dialog` 承担，`Mask` 是兜底能力。

## 何时使用 / 何时不用
- 用：新手引导，需要在特定位置挖洞高亮并拦截其余区域点击。
- 用：自绘浮层需要一层独立遮罩且层级可控。
- 用：需要遮罩但内容区由第三方库渲染（如某些图表库的浮层）。
- 不用：普通弹层，改用 `Popup` / `Dialog` / `ActionSheet`，它们已包含遮罩与动画。
- 不用：只需要半透明背景色，用 CSS `background: rgba(...)` 更轻，不必引入组件。
- 不用：需要遮罩上承载文案与按钮，改用 `Popup`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `visible` | 是否显示 | 受控，与引导状态绑定 |
| `onMaskClick` | 点击遮罩 | 引导场景常设置为「点击进入下一步」 |
| `color` | 遮罩颜色 | 默认为黑色系，需要高亮引导时用更深的值 |
| `opacity` | 透明度 | 数值，引导场景常用 0.6~0.8 |
| `destroyOnClose` | 关闭时销毁 | 引导结束后建议销毁，避免残留在 DOM |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则遮罩的颜色变量与过渡动画不生效，可能出现完全不透明或看不见。
2. 能用 `Popup` / `Dialog` 实现时不要手写 `Mask` + `position: fixed` 内容层，层级、动画与安全区都要自己维护，极易出错。
3. `Mask` 本身不阻止背景滚动，需要手动给 `body` 加 `overflow: hidden`（关闭后恢复），否则遮罩下页面仍会滑动。
4. 引导类遮罩要用 `z-index` 与业务层区分，但不要写 `9999` 这类极端值，会盖住 `Toast` 与 `Dialog`。
5. 遮罩必须可关闭：`onMaskClick` 或明确的关闭按钮，否则用户被永久困住。
6. 引导完成后要把「已看过」写入本地存储，否则每次进入页面都弹。
7. 点击穿透是常见问题：遮罩层必须阻止事件冒泡，避免点到下面的按钮触发业务逻辑。

## 反例
```tsx
// 错误：遮罩不阻止背景滚动，z-index 写死 9999 盖住 Toast；无法关闭
<Mask visible style={{ zIndex: 9999 }} />
```

## 示例
```tsx
import { Mask } from 'antd-mobile';
import { useEffect, useState } from 'react';

export function GuideOverlay({ targetRef }: { targetRef: React.RefObject<HTMLElement> }) {
  const [open, setOpen] = useState(() => !localStorage.getItem('guide-done'));

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <>
      {/* 遮罩只负责拦截点击与压暗背景 */}
      <Mask
        visible
        opacity={0.7}
        onMaskClick={() => {
          localStorage.setItem('guide-done', '1');  // 只弹一次
          setOpen(false);
        }}
      />
      {/* 高亮内容层单独定位，层级低于 Toast 等反馈组件 */}
      <div
        style={{
          position: 'fixed',
          left: 16,
          right: 16,
          top: (targetRef.current?.getBoundingClientRect().bottom ?? 120) + 12,
          zIndex: 1000,
          background: '#fff',
          borderRadius: 8,
          padding: 12,
        }}
      >
        点击这里可以筛选订单，试试看
      </div>
    </>
  );
}
```
