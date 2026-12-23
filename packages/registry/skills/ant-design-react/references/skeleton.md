---
skill: ant-design-react
title: Skeleton
category: 反馈
names: [Skeleton]
summary: 按内容结构渲染的骨架占位，用于首屏与列表加载时减少布局跳动
---

# `Skeleton`

> 返回目录：[index.md](../index.md)

## 用途
数据返回前先用灰块勾出内容轮廓，让用户预判即将出现的信息结构。相比 `Spin` 它保留了布局尺寸，加载完成时不会整块跳动，是首屏与列表的默认选择。

## 何时使用 / 何时不用
- 用：首屏卡片、详情字段、列表项结构已知，只缺数据。
- 用：内容区高度较大，用 `Spin` 会造成明显跳动。
- 用：需要局部占位（头像、图片、输入框）时用子组件。
- 不用：无法预判结构的短请求 → 用 `Spin`。
- 不用：已有旧数据、只是局部刷新 → 用包裹式 `Spin`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `loading` | 为 true 显示骨架，否则渲染子节点 | 包裹内容时唯一开关 |
| `active` | 播放闪烁动画 | 默认 `false`，长等待可开 |
| `avatar` | 头像占位或配置对象 | 可设 `{ shape, size }` |
| `title` | 标题占位配置 | 传 `false` 可隐藏 |
| `paragraph` | 段落占位 `{ rows, width }` | `rows` 控制行数 |
| `Skeleton.Avatar` / `Input` / `Image` | 单元素骨架 | 尺寸要与真实元素一致 |

## 使用规范
1. 具名导入 `import { Skeleton } from 'antd'`，子组件用 `Skeleton.Avatar` 属性访问，不深引内部路径。
2. 骨架尺寸必须与真实内容一致（行数、头像大小、卡片高度），否则加载完成后仍会跳动。
3. 首屏用 `loading` 包裹真实结构，比 `if (!data) return <Skeleton />` 更能保持布局稳定。
4. 列表渲染与预期条数相同的骨架条目，只渲染一条会让列表高度突变。
5. 快速请求（<200ms）不显示骨架，或用延迟开关避免闪烁。
6. 深色主题下骨架色由 `colorFillContent` 等 token 派生，不要写死灰色。

## 反例
```tsx
// 错误：骨架只有一段，真实内容是三行卡片，加载完成后高度明显跳变
{loading ? <Skeleton /> : <Card>{renderDetail(data)}</Card>}
```

## 示例
```tsx
import { Card, Skeleton } from 'antd';
import { useEffect, useState } from 'react';
type Article = { title: string; summary: string };
export function ArticleCard({ id }: { id: string }) {
  const [loading, setLoading] = useState(true);
  const [article, setArticle] = useState<Article | null>(null);
  useEffect(() => {
    let alive = true;
    fetch(`/api/articles/${id}`)
      .then((r) => r.json())
      .then((d) => alive && setArticle(d))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [id]);

  return (
    <Card style={{ width: 360 }}>
      <Skeleton loading={loading} active avatar paragraph={{ rows: 3 }}>
        <Card.Meta title={article?.title} description={article?.summary} />
      </Skeleton>
    </Card>
  );
}
```
