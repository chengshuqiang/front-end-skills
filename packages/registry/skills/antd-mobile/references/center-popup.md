---
skill: antd-mobile
title: CenterPopup
category: 反馈
names: [CenterPopup]
summary: 屏幕居中的弹窗容器，用 bodyStyle 定宽高承载活动与简单表单
---

# `CenterPopup`

> 返回目录：[index.md](../index.md)

## 用途
在屏幕正中弹出的浮层，用于活动弹窗、版本更新提示、简单的居中表单。它和 `Popup` 的差别只在位置：内容相对屏幕居中而不是贴边，视觉上更像传统模态框。移动端适合内容量少、需要用户聚焦的场景。

## 何时使用 / 何时不用
- 用：活动弹窗、新人礼包（配图片 + 按钮）。
- 用：版本更新提示、公告详情（内容 3~6 行）。
- 用：居中展示的简单表单（2~3 个字段）。
- 不用：内容超过一屏，改用 `Popup` 半屏并在内部滚动。
- 不用：需要标准的确认 / 取消语义，改用 `Dialog`。
- 不用：底部动作列表，改用 `ActionSheet`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `visible` | 是否显示 | 受控，与打开状态绑定 |
| `onMaskClick` | 点击遮罩 | 活动强弹窗可关闭此行为，但必须提供关闭按钮 |
| `bodyStyle` | 内容区样式 | 定宽（如 `width: '80%'`）与圆角，避免贴边 |
| `destroyOnClose` | 关闭销毁内容 | 表单类弹窗建议开启 |
| `afterClose` | 关闭动画结束 | 用于恢复滚动与重置状态 |
| `mask` | 是否显示遮罩 | 活动弹窗通常保留 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则居中定位与出入场缩放动画失效，弹窗会显示在左下角。
2. 内容高度不要超过屏幕的 80%，超出时改为底部 `Popup` 并在内部滚动；居中弹窗内部滚动体验很差。
3. 必须提供可见的关闭按钮（右上角 X 或底部「我知道了」），只靠点击遮罩关闭会让用户找不到出口。
4. 活动弹窗不要做成「只能点按钮关闭」，强制弹窗会显著提高跳出率，且遮罩点击必须能关。
5. 图片类弹窗的图片要压缩并预留宽高，避免加载完成后弹窗高度跳动。
6. 弹窗内的按钮宽度统一（`block`），主操作在上；两个按钮并排时主按钮在右。
7. 打开时锁背景滚动，关闭后在 `afterClose` 恢复，否则背景页面会跟着滑。
8. 同屏不要叠加两个 `CenterPopup`，需要串行提示时先关一个再开下一个。

## 反例
```tsx
// 错误：只靠遮罩关闭且 onMaskClick 未绑定，用户被卡在弹窗里；内容超一屏还不滚动
<CenterPopup visible>
  <LongContent />
</CenterPopup>
```

## 示例
```tsx
import { Button, CenterPopup } from 'antd-mobile';
import { useState } from 'react';

export function ActivityPopup({ image, onJoin }: { image: string; onJoin: () => void }) {
  const [open, setOpen] = useState(true);

  return (
    <CenterPopup
      visible={open}
      onMaskClick={() => setOpen(false)}   // 遮罩可关，避免强制弹窗
      bodyStyle={{ width: '80%', borderRadius: 12, overflow: 'hidden' }}
      afterClose={() => { document.body.style.overflow = ''; }}
    >
      <img src={image} alt="活动" style={{ width: '100%', display: 'block' }} />

      <div style={{ padding: 16 }}>
        <div style={{ fontSize: 14, marginBottom: 12 }}>新人专享 50 元券，下单立减</div>
        <Button block color="primary" onClick={() => { onJoin(); setOpen(false); }}>
          立即领取
        </Button>
        {/* 必须提供可见的关闭出口 */}
        <Button block fill="none" style={{ marginTop: 8 }} onClick={() => setOpen(false)}>
          暂不需要
        </Button>
      </div>
    </CenterPopup>
  );
}
```
