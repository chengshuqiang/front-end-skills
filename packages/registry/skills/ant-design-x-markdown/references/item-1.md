---
skill: ant-design-x-markdown
title: 滚动策略
category: 核心渲染与流式
names: [滚动策略]
summary: 流式追加时的滚动跟随策略，尊重用户上滑并把写操作合并到帧回调
---

# `滚动策略`

> 返回目录：[index.md](../index.md)

## 用途

解决"AI 一边输出、消息列表一边变高"时该不该滚动的问题。理想行为是：用户停在底部时持续跟随最新内容，用户主动上滑回看历史时立即停止跟随并提供"回到底部"入口。实现上还要把高频的滚动写操作合并，避免每个 token 都触发布局抖动。

## 何时使用 / 何时不用

**用**
- 消息列表 + 流式正文输出，列表高度持续增长的场景。
- 需要在用户上滑时暂停自动跟随、并在新消息到达时提示的场景。
- 图表、图片、代码块懒加载导致高度二次变化的场景。

**不用**
- 内容一次性渲染完成的静态页面：浏览器默认滚动就够。
- 单条消息内的小容器滚动：直接交给内部容器，不要接管全局滚动。
- 使用成熟虚拟列表且其已提供 `followOutput` 之类能力时，优先用库自带开关。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| 底部判定 | `scrollTop + clientHeight >= scrollHeight - 40` | 阈值 40px 左右，太小频繁误判 |
| 滚动写入时机 | 合并到 `requestAnimationFrame` | 每个 token 直接 `scrollTo` 会掉帧 |
| 用户上滑 | 判定为非底部后停止自动跟随 | 不要用 `smooth` 每帧调用 |
| 回到底部入口 | 非底部且内容有更新时显示 | 点击后恢复自动跟随 |
| 容器 | 消息列表滚动容器 | 需明确 `overflow-y: auto` 的那一层 |

## 使用规范

1. 只在接近底部时自动滚动；无条件滚到底会让用户永远无法回看上文，这是最容易被投诉的行为。
2. 把滚动写操作合并到 `requestAnimationFrame`，并在帧回调里重读 `scrollHeight`；在每个 token 回调里直接滚动是最常见的掉帧原因。
3. 用户上滑后立刻置"不跟随"标记，直到用户点"回到底部"或自己滚回底部才恢复。
4. 判定与写入必须针对同一个滚动容器；列表外层还有一层 `overflow: hidden` 时容易算错 `scrollHeight`。
5. 首次进入会话、切换会话各执行一次滚动到底部，随后交给跟随逻辑。
6. 图片、Mermaid 图表加载完成后高度会变，需要触发一次校正，否则会停在半空。
7. 卸载时取消挂起的 `requestAnimationFrame`，避免对流已结束的容器继续写入。

## 反例

```tsx
// 错误：每个 token 都强制滚到底，用户无法回看
useEffect(() => {
  const el = listRef.current;
  el?.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
}, [content]);
```

## 示例

```tsx
import { useCallback, useEffect, useRef } from 'react';

const BOTTOM_GAP = 40;

export function useStickyScroll(deps: unknown[]) {
  const ref = useRef<HTMLDivElement>(null);
  const followRef = useRef(true);
  const frameRef = useRef(0);

  // 判断是否接近底部，并记录用户是否主动上滑
  const onScroll = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    followRef.current = el.scrollTop + el.clientHeight >= el.scrollHeight - BOTTOM_GAP;
  }, []);

  const scrollToBottom = useCallback(() => {
    followRef.current = true;
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  useEffect(() => {
    if (!followRef.current) return; // 用户已上滑，不打断阅读
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      const el = ref.current;
      if (el) el.scrollTop = el.scrollHeight; // 合并写入，避免每帧多次布局
    });
    return () => cancelAnimationFrame(frameRef.current);
  }, deps);

  return { ref, onScroll, scrollToBottom };
}
```
