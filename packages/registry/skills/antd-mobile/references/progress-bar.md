---
skill: antd-mobile
title: ProgressBar
category: 数据展示
names: [ProgressBar]
summary: 线性进度条展示上传、额度或任务完成百分比
---

# `ProgressBar`

> 返回目录：[index.md](../index.md)

## 用途
用横向进度条表达一个可量化的完成度：文件上传、额度使用、任务进度、活动达成率。它以受控的 `percent` 驱动，宽度与颜色随百分比变化，右侧可显示百分比文案。相比环形进度，线性条更适合宽容器与列表内嵌场景。

## 何时使用 / 何时不用
- 用：上传 / 下载进度、数据处理进度。
- 用：额度、容量使用率（已用 3.2G / 10G）。
- 用：活动目标完成度、等级成长值展示。
- 不用：无明确百分比的加载状态（等待接口），用 `Loading` 或 `Skeleton`。
- 不用：需要强视觉聚焦的单指标（评分、健康分），用 `ProgressCircle`。
- 不用：步骤流程，用 `Steps` 语义更准确。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `percent` | 进度值 | 一般传 0~100 的数值，受控由业务驱动 |
| `text` | 是否显示百分比文案，或自定义文案 | 传 `false` 隐藏，传节点则替换默认百分比 |
| `strokeWidth` | 进度条粗细 | 数值，移动端常用 4~8 |
| `strokeColor` | 进度条颜色 | 跟随语义：正常用主色，超限用 `danger` |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则进度条的圆角与过渡动画不生效。
2. `percent` 必须来自真实数据（上传进度、接口返回），禁止前端假动画推进到 99% 后卡住，用户会认为卡死。
3. 数值要 clamp 到 0~100，接口返回异常值（如 120 或 -5）会导致条宽溢出容器。
4. 上传类进度要区分「上传中 / 服务端处理中」：上传到 100% 后若还在处理，文案要改成「处理中」，避免用户以为完成就离开。
5. 深色背景上要改 `strokeColor`，默认主色在深底上对比度不足。
6. 进度条宽度由父容器决定，父级必须有确定宽度，放在 `inline` 元素里会塌陷成 0。
7. 高频更新（如每秒多次）要做节流或按 1% 粒度更新，否则频繁重渲染影响滚动流畅度。
8. 进度条只是展示，不可点击，不要把「点击查看详情」绑在它上面。

## 反例
```tsx
// 错误：前端假进度到 99% 卡住；percent 未 clamp，异常值撑破布局
<ProgressBar percent={fakeTimer} text />
```

## 示例
```tsx
import { ProgressBar } from 'antd-mobile';
import { useEffect, useState } from 'react';

export function UploadProgress({ file }: { file: File }) {
  const [percent, setPercent] = useState(0);
  const [phase, setPhase] = useState<'uploading' | 'processing'>('uploading');

  useEffect(() => {
    // 真实进度：来自上传 SDK 的回调，而不是定时器假推
    const task = api.upload(file, (p) => {
      setPercent(Math.min(100, Math.max(0, Math.round(p * 100)))); // clamp
    });
    task.then(() => setPhase('processing'));
    return () => task.abort();
  }, [file]);

  return (
    <div style={{ padding: 12 }}>
      <div style={{ marginBottom: 6, fontSize: 13, color: 'var(--adm-color-weak)' }}>
        {phase === 'uploading' ? '上传中' : '服务端处理中'}
      </div>
      {/* 父容器有确定宽度，进度条才能撑开 */}
      <ProgressBar
        percent={percent}
        strokeWidth={6}
        strokeColor={percent >= 100 ? 'var(--adm-color-success)' : 'var(--adm-color-primary)'}
      />
    </div>
  );
}
```
