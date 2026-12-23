---
skill: antd-mobile
title: Popup
category: 反馈
names: [Popup]
summary: 自定义浮层容器，position 选方向并由 visible 与 onMaskClick 控制开关
---

# `Popup`

> 返回目录：[index.md](../index.md)

## 用途
承载任意自定义内容的浮层容器：筛选面板、半屏详情、地址选择、操作面板。它负责遮罩、出入场动画、层级与安全区，内容区完全由业务决定。所有「需要盖住页面但又要有自定义内容」的场景都应该用它，而不是手写 `fixed` + `z-index`。

## 何时使用 / 何时不用
- 用：底部弹出的筛选面板、规格选择面板。
- 用：左右侧滑的抽屉（类目、设置）。
- 用：半屏详情、长表单弹层。
- 用：需要自定义内容但不需要确认 / 取消按钮语义的浮层。
- 不用：二次确认与强提示，改用 `Dialog`。
- 不用：居中弹窗且内容较简单，改用 `CenterPopup` 或 `Modal`。
- 不用：轻提示，改用 `Toast`。
- 不用：在 `Popup` 里手写确认按钮拼出确认框，弹层职责会混乱，用户在不同流程看到不同交互。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `visible` | 是否显示 | 受控，必须与打开状态的 state 绑定 |
| `position` | `bottom` / `top` / `left` / `right` | 默认 `bottom`；左右抽屉用 `left` / `right` |
| `onMaskClick` | 点击遮罩 | 必须绑定，否则用户无法通过遮罩关闭 |
| `bodyStyle` | 内容区样式 | 常用于设定高度（如 `height: '60vh'`） |
| `destroyOnClose` | 关闭时销毁内容 | 表单类弹层建议开启，避免下次打开残留旧值 |
| `afterClose` | 关闭动画结束回调 | 在这里恢复滚动、重置状态 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则遮罩透明度、圆角与出入场动画全部失效，弹层会直接闪现。
2. `Popup` 打开时要锁住背景滚动，关闭后在 `afterClose` 里恢复，否则背景页面会跟着滑动（穿透滚动）。
3. `bodyStyle` 里给定高度时，内容区要自行 `overflow: auto`，让弹层高度稳定、内部滚动，而不是让弹层随内容长高。
4. 弹层内的表单要在关闭时重置：开 `destroyOnClose` 或在 `afterClose` 里 `form.resetFields()`，否则第二次打开是上次的值。
5. 键盘弹起会顶起底部弹层，弹层内的输入框需要监听 `visualViewport` 调整高度，否则输入区被键盘遮挡。
6. 底部 `Popup` 必须考虑安全区：内容容器加 `padding-bottom: env(safe-area-inset-bottom)`，否则按钮贴着手势条。
7. 层级冲突不要在业务里写 `z-index: 9999`：`Popup` 内部若再开 `Dialog` / `Toast` 由组件管理层级，手写层级会互相覆盖。
8. 不要嵌套两层 `Popup` 承载「弹层内再弹层」的业务，改为关闭当前弹层再打开下一个，否则遮罩层叠两层，视觉发灰且手势混乱。

## 反例
```tsx
// 错误：没有 onMaskClick 关不掉；没开 destroyOnClose，第二次打开还是上次填的值
<Popup visible={open} bodyStyle={{ height: 400 }}>
  <FilterForm />
</Popup>
```

## 示例
```tsx
import { Button, Popup } from 'antd-mobile';
import { useState } from 'react';

export function FilterPanel({ onApply }: { onApply: (v: { tags: string[] }) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button size="small" onClick={() => setOpen(true)}>筛选</Button>

      <Popup
        visible={open}
        position="bottom"
        onMaskClick={() => setOpen(false)}   // 遮罩可关
        destroyOnClose                       // 关闭销毁，避免残留旧值
        afterClose={() => {
          document.body.style.overflow = ''; // 恢复背景滚动
        }}
        bodyStyle={{
          height: '60vh',
          overflowY: 'auto',
          paddingBottom: 'env(safe-area-inset-bottom)', // 安全区
        }}
      >
        {/* 自定义内容，确认按钮在内容里，但语义上这是筛选面板而非确认框 */}
        <div style={{ padding: 16 }}>
          <FilterTags onConfirm={(tags) => {
            onApply({ tags });
            setOpen(false);
          }} />
        </div>
      </Popup>
    </>
  );
}
```
