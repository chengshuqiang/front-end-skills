---
skill: antd-mobile
title: Skeleton
category: 数据展示
names: [Skeleton]
summary: 首屏与列表加载占位，用骨架结构匹配真实内容减少跳动
---

# `Skeleton`

> 返回目录：[index.md](../index.md)

## 用途
数据请求返回前占位，用灰色块勾勒出即将出现的内容结构（标题、段落、图片位），让页面在等待时就有形状。相比整屏 `Loading`，骨架能降低感知等待时间并避免内容突然替换导致的布局跳动。移动端首屏、列表分页、详情页都适用。

## 何时使用 / 何时不用
- 用：首屏数据请求（详情、个人信息）返回前的整块占位。
- 用：列表首次加载，按行数渲染对应数量的骨架。
- 用：切换筛选条件后内容重新加载，保留骨架稳定页面高度。
- 不用：下拉刷新过程中的占位，`PullToRefresh` 已有自己的指示器。
- 不用：提交按钮的等待态，用 `Button loading`。
- 不用：加载超过 2 秒仍无数据时只显示骨架，应加文案或超时兜底，骨架不宜长时间停留。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `animated` | 是否显示呼吸动画 | 首屏建议开启，低端机大量骨架会掉帧 |
| `Skeleton.Title` | 标题占位块 | 用于替代标题行 |
| `Skeleton.Paragraph` | 段落占位块 | `rows` 控制行数，与真实文案行数接近 |
| `rows` | 段落行数 | 按真实内容行数设置，别一律 3 行 |
| `Skeleton` 容器样式 | 宽高与圆角 | 用样式贴合真实内容尺寸与圆角 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则骨架块颜色、圆角与呼吸动画不生效，会显示成实心黑块。
2. 骨架结构必须与真实内容一致（行数、图片位、按钮位），结构与真实布局不一致会让加载完成后页面跳动，比不显示骨架更差。
3. 列表首屏渲染骨架时按可视区行数（约 5~8 行）渲染，不要一次渲染 20 行。
4. 大量 `animated` 骨架（超过 20 个节点）在低端安卓机上会明显掉帧，长列表首屏建议关掉动画。
5. 加载失败要切换到 `ErrorBlock`，不要让骨架永远转下去；建议 8 秒超时兜底。
6. 骨架高度要与最终内容高度接近，否则会出现「骨架 → 内容」两段式跳动。
7. 骨架不承载任何交互，不要给骨架块绑 `onClick`。

## 反例
```tsx
// 错误：一个方块代替整页；结构与真实内容不一致，加载完成后页面大幅跳动
<Skeleton animated style={{ height: 300 }} />
```

## 示例
```tsx
import { ErrorBlock, List, Skeleton } from 'antd-mobile';
import { useEffect, useState } from 'react';

interface Article { id: string; title: string; cover: string; summary: string }

export function ArticleDetail({ id }: { id: string }) {
  const [data, setData] = useState<Article | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    api.article(id)
      .then((res) => alive && setData(res))
      .catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [id]);

  if (failed) return <ErrorBlock status="busy" description="加载失败，请稍后重试" />;

  // 骨架结构与真实内容一致：封面 + 标题 + 三段正文
  if (!data) {
    return (
      <div style={{ padding: 16 }}>
        <Skeleton animated style={{ width: '100%', height: 180, borderRadius: 8 }} />
        <Skeleton.Title animated style={{ marginTop: 16 }} />
        <Skeleton.Paragraph animated rows={4} />
      </div>
    );
  }

  return (
    <List header={data.title}>
      <List.Item description={data.summary}>{data.title}</List.Item>
    </List>
  );
}
```
