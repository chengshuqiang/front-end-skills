---
skill: ant-design-x
title: Actions
category: 推理与工具
names: [Actions]
summary: 单条消息底部的一行操作，负责复制、重新生成、评价等消息级动作
---

# `Actions`

> Ant Design X（ant-design-x）· 分类：推理与工具
> 返回目录：[index.md](../index.md)

## 用途
一条消息读完之后能做什么：复制原文、重新生成回答、点赞或点踩。
它只把操作项排成一行并抛出点击事件，不持有请求状态、不发请求。
通常放进 `Bubble` 的 `footer`，操作与消息 id 严格绑定。

## 何时使用 / 何时不用
- 用：助手回答结束时需要复制、重新生成、评价。
- 用：用户提问旁需要「复制问题」「编辑后重发」。
- 用：不同角色要给不同操作集（用户侧只复制，助手侧才重生成）。
- 不用：生成中不要开放重生成，中断用 `Sender` 的 `loading` + `onCancel`。
- 不用：新建会话、清空历史这类全局动作放页面工具栏或 `Conversations`。
- 不用：避免自己写一排 `Button` 再逐个拼样式，`Actions` 已统一间距与尺寸。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | 操作项数组，每项 `{ key, label, icon, danger?, disabled?, onItemClick? }` | `key` 需唯一，同一消息内不要用数组下标 |
| `onClick` | 统一点击回调，入参含被点项信息 `{ key, item }` | 与项内 `onItemClick` 二选一，别重复触发 |
| `variant` | `'filled'` 带底色 / `'borderless'` 无底色 | 气泡内用 `borderless`，避免双层底 |
| `size` | 操作项尺寸 | 具体取值随版本变化，以安装版本为准 |
| `item.icon` | 图标节点，如 `<CopyOutlined />` | 纯图标项必须补 `aria-label` |

## 使用规范
1. 挂在最外层 `XProvider` 子树内，间距走主题 token，不覆盖 `ant-*` 内部 class。
2. `items` 用 `useMemo` 按消息 id 派生，否则每次流式更新都会重建整列操作项。
3. 消息 `status` 不是成功态时不渲染「重新生成」，否则会与进行中的请求互相覆盖。
4. 重生成前先移除该条助手消息，再以同一份提问文本调用 `onRequest`，不要另起请求通道。
5. 复制取 Markdown 原文而非渲染后 DOM 文本，代码块要保留围栏，粘贴到编辑器才可用。
6. `navigator.clipboard` 在非安全上下文或未授权时会失败，必须 catch 并提示手动复制。
7. 点击后给可见反馈（复制成功提示、按钮短暂禁用），否则用户会反复点。
8. 同一条消息只挂一套操作条，`footer` 与自定义操作区不要同时出现。

## 反例
```tsx
// 错误：流式未结束就允许重生成，且忽略剪贴板异常
<Actions
  items={[{ key: 'retry', label: '重新生成' }, { key: 'copy', label: '复制' }]}
  onClick={({ key }) => key === 'copy' && navigator.clipboard.writeText(text)}
/>
```

## 示例
```tsx
import { Actions } from '@ant-design/x';
import { CopyOutlined, ReloadOutlined } from '@ant-design/icons';
import { useCallback, useMemo } from 'react';

type Props = { id: string; text: string; done: boolean; onRetry: (id: string) => void };

export function MessageActions({ id, text, done, onRetry }: Props) {
  const copy = useCallback(() => {
    // 复制失败要降级提示，不能静默吞掉
    navigator.clipboard.writeText(text).catch(() => window.alert('复制失败，请手动选择文本'));
  }, [text]);

  const items = useMemo(
    () => [
      { key: 'copy', label: '复制', icon: <CopyOutlined aria-label="复制回答" />, onItemClick: copy },
      ...(done
        ? [
            {
              key: 'retry',
              label: '重新生成',
              icon: <ReloadOutlined aria-label="重新生成回答" />,
              onItemClick: () => onRetry(id),
            },
          ]
        : []),
    ],
    [copy, done, id, onRetry],
  );

  return <Actions items={items} variant="borderless" onClick={({ key }) => key === 'retry' && onRetry(id)} />;
}
```
