---
skill: ant-design-react
title: Spin
category: 反馈
names: [Spin]
summary: 局部或整页的加载指示器，用于等待数据但尚无可渲染内容时
---

# `Spin`

> 返回目录：[index.md](../index.md)

## 用途
在数据尚未返回、又没有可渲染的旧内容时给一个转圈提示，例如按钮提交、区块首次加载。视觉上是旋转的加载图标，可包住内容并加一层半透明遮罩。

## 何时使用 / 何时不用
- 用：区块首次加载、内容结构未知。
- 用：局部刷新，需要保留旧内容（包裹式）。
- 用：提交按钮之外的短时等待。
- 不用：结构已知的首屏/列表 → 用 `Skeleton` 减少跳动。
- 不用：耗时超过几秒的任务 → 用 `Progress` 给真实进度。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `spinning` | 是否加载中 | 包裹内容时为 `true` 才显示遮罩 |
| `tip` | 提示文案 | 仅在包裹内容或 `fullscreen` 时显示 |
| `delay` | 延迟多少毫秒显示 | 快速请求设 200 可避免闪烁 |
| `size` | `small` / `default` / `large` | 小容器用 `small` |
| `indicator` | 自定义加载图标 | 需要 `spin` 的图标才转动 |
| `fullscreen` | 全屏遮罩 | 用于整页阻塞式等待 |

## 使用规范
1. 具名导入 `import { Spin } from 'antd'`，不要用自绘的 CSS 动画代替。
2. 包裹式用法要求子元素有确定高度，空内容时遮罩会塌陷成一条线。
3. 快速请求配 `delay={200}`，避免请求 50ms 就返回时闪一下加载图标。
4. `tip` 只贴在图标下方，文案要短；包裹内容时 `tip` 才生效。
5. 加载态与业务状态要分开：请求失败后必须把 `spinning` 复位，否则一直转圈。
6. 全屏 `fullscreen` 会阻止交互，只在不可并行操作的场景使用，并确保异常路径也会关闭。

## 反例
```tsx
// 错误：请求失败后没有复位 spinning，页面一直转圈；子元素为空时遮罩塌陷
<Spin spinning={loading} tip="加载中">{list.length > 0 && <List dataSource={list} />}</Spin>
```

## 示例
```tsx
import { Card, Spin } from 'antd';
import { useEffect, useState } from 'react';

export function DetailPanel({ id }: { id: string }) {
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');

  useEffect(() => {
    let alive = true;
    fetch(`/api/detail/${id}`)
      .then((r) => r.json())
      .then((d) => alive && setText(d.text))
      .catch(() => alive && setText('加载失败，请重试'))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [id]);

  return (
    <Spin spinning={loading} delay={200} tip="加载中">
      <Card style={{ minHeight: 160 }}>{text}</Card>
    </Spin>
  );
}
```
