---
skill: ant-design-react
title: Progress
category: 反馈
names: [Progress]
summary: 用进度条或圆环表达任务完成比例，适用于上传、构建与占比统计
---

# `Progress`

> 返回目录：[index.md](../index.md)

## 用途
把「已完成多少、还剩多少」可视化：线形进度条、圆环、仪表盘或分段色块。适合上传下载、任务执行与指标占比等需要量化进度的场景。

## 何时使用 / 何时不用
- 用：可计算比例的任务执行（上传、导入、构建）。
- 用：展示占比而非趋势的统计卡片。
- 用：长表单/向导的整体完成度。
- 不用：只有加载中与已完成两态 → 用 `Spin` 或 `Skeleton`。
- 不用：没有真实进度 → 用 `Spin`，不要用定时器造假进度。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `percent` | 0~100 的数字 | 必填，越界需自行夹紧 |
| `type` | `line` / `circle` / `dashboard` | 默认 `line` |
| `status` | `success` / `exception` / `active` / `normal` | `success` 会替换为对勾图标 |
| `showInfo` | 是否显示文字或图标 | 默认 `true`，紧凑布局可关 |
| `format` | 自定义显示内容函数 | 返回节点，每次渲染都会执行 |
| `success.percent` | 分段成功量 | 表达「部分成功」时使用 |

## 使用规范
1. 具名导入 `import { Progress } from 'antd'`，不要为圆环自绘 SVG。
2. `percent` 必须夹在 0~100，接口给小数或负数时先 `Math.min(100, Math.max(0, n))`。
3. 语义靠 `status` 而非颜色：失败 `exception`、成功 `success`、运行中 `active`。
4. 进度来源要真实（轮询或 SSE），任务结束与组件卸载时必须清掉定时器。
5. 轮询要防竞态：切换任务时丢弃旧响应，避免旧进度覆盖新任务。
6. 深色主题下 `strokeColor` 取 `theme.useToken().colorPrimary`，不要硬编码色值。

## 反例
```tsx
// 错误：假进度 + 未清理定时器，组件卸载后仍持续 setState
useEffect(() => { const t = setInterval(() => setPercent((p) => p + 5), 500); }, []);
```

## 示例
```tsx
import { Progress } from 'antd';
import { useEffect, useState } from 'react';

export function TaskProgress({ taskId }: { taskId: string }) {
  const [state, setState] = useState({ percent: 0, failed: false });

  useEffect(() => {
    let alive = true;
    const timer = window.setInterval(async () => {
      const res = await fetch(`/api/tasks/${taskId}`).then((r) => r.json());
      if (!alive) return;
      setState({ percent: Math.min(100, Math.max(0, res.percent)), failed: res.status === 'failed' });
    }, 1500);
    return () => { alive = false; window.clearInterval(timer); };
  }, [taskId]);

  return (
    <Progress type="circle" percent={state.percent} size={96}
      status={state.failed ? 'exception' : state.percent === 100 ? 'success' : 'active'}
      format={(p) => (state.failed ? '已中断' : `${p}%`)} />
  );
}
```
