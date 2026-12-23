---
skill: antd-mobile
title: FloatingPanel
category: 布局
names: [FloatingPanel]
summary: 可拖拽的底部浮动面板，用 anchors 定义停靠高度，适合地图与列表叠层页面
---

# `FloatingPanel`

> 返回目录：[index.md](../index.md)

## 用途
一个可以从底部拖拽、在几个预设高度间停靠的浮动面板。内容区常放列表、详情摘要或筛选结果，面板背后的页面（地图、大图、上一级列表）保持可见可交互。用于打车/配送类地图页、房源地图列表、巡检点位详情。

## 何时使用 / 何时不用
- 用：页面主体是地图或大图，需要在上面叠一层可伸缩的列表。
- 用：列表与详情需要快速切换，但不想跳页或开弹层。
- 用：需要用户自己控制内容区占屏比例的场景。
- 不用：普通底部弹层（固定高度、打开即全屏或半屏），用 `Popup`。
- 不用：内容很少（一两行信息），直接用固定底栏更省事。
- 不用：面板内还有复杂表单提交，交互焦点会被拖拽手势打断，改用整页或 `Popup`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `anchors` | 停靠高度数组（像素），如 `[120, 320, window.innerHeight]` | 必填，按升序排列，否则拖拽停靠位置错乱 |
| `defaultAnchor` | 初始停靠高度 | 必须是 `anchors` 中的某一项 |
| `onHeightChange` | `(height, anchor) => void` | 面板高度变化时触发，用来按高度切换内容密度 |
| `header` | 自定义头部（拖拽条区域） | 不传用默认拖拽条，传了要保证仍可拖拽 |
| `duration` / `easing` | 停靠动画时长与缓动 | 默认即可，弱设备上缩短耗时 |
| `children` | 面板内容 | 内容区需要自己处理滚动，面板只负责高度 |

部分版本还提供实例方法与 `onAnchorChange` 等回调，具体以安装版本的类型声明为准。

## 使用规范
1. `anchors` 必须升序，且每个值都小于等于视口高度；传入超出屏幕的值会让面板「卡」在不可见位置。
2. `anchors` 依赖视口高度时，用 `window.innerHeight` 计算并监听 `resize` 重新计算，横竖屏切换后高度会失效。
3. 内容区必须自己设 `overflow: auto` 并给确定高度，否则拖拽时内容会把面板撑开，出现两套滚动。
4. 用 `onHeightChange` 按高度切换信息密度：最矮时只显示摘要行，展开后加载明细列表，避免一次性渲染大列表。
5. 面板展开到最大高度时要点掉背景的滚动与手势，否则拖拽会同时滚动背后的页面。
6. 底部要留安全区：内容容器加 `padding-bottom: env(safe-area-inset-bottom)`。
7. 拖拽条区域至少 24px 高并且避免在上面放按钮，否则手势与点击冲突。
8. 面板背后是可交互地图时，注意手势穿透：面板收起后地图不能处于「拖拽锁定」状态。

## 反例
```tsx
// 错误：anchors 不是升序，拖拽时停靠位置来回跳
<FloatingPanel anchors={[420, 180, 80]}>...</FloatingPanel>

// 错误：defaultAnchor 不在 anchors 中，首帧高度异常
<FloatingPanel anchors={[120, 320]} defaultAnchor={200}>...</FloatingPanel>

// 错误：内容区没有滚动容器，展开后整页跟着滚
<FloatingPanel anchors={[120, 320]}>
  <div style={{ height: 1200 }}>长列表</div>
</FloatingPanel>
```

## 示例
```tsx
import { FloatingPanel, List } from 'antd-mobile';
import { useEffect, useState } from 'react';

export default function MapWithList() {
  const [maxHeight, setMaxHeight] = useState(window.innerHeight * 0.9);

  // 视口变化（横竖屏、键盘）时重新计算停靠高度
  useEffect(() => {
    const onResize = () => setMaxHeight(window.innerHeight * 0.9);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const anchors = [120, 320, Math.floor(maxHeight)]; // 必须升序

  return (
    <FloatingPanel
      anchors={anchors}
      defaultAnchor={320}
      onHeightChange={(height) => {
        // 面板较矮时只显示摘要，展开后再加载明细
        if (height > 300) void loadDetail();
      }}
    >
      <div style={{ height: '100%', overflow: 'auto', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <List>
          {rows.map((row) => (
            <List.Item key={row.id} description={row.address}>
              {row.name}
            </List.Item>
          ))}
        </List>
      </div>
    </FloatingPanel>
  );
}
```
