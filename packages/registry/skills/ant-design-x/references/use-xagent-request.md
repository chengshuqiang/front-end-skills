---
skill: ant-design-x
title: useXAgent({ request })
category: 全局与 hooks
names: [useXAgent({ request })]
summary: 只负责一次请求怎么发，把流式片段、成功与失败回传给上层，不保存消息
---

# `useXAgent({ request })`

> Ant Design X（ant-design-x）· 分类：全局与 hooks
> 返回目录：[index.md](../index.md)

## 用途
把「一次提问怎么发出去」封装成一个 agent：在 `request` 里写 fetch 或 SSE，通过回调把进度交回上层。
它不持有消息数组、不做会话分桶，也不渲染任何界面。
消息与渲染分别归 `useXChat` 和 `Bubble`，三者职责必须分开。

## 何时使用 / 何时不用
- 用：已有后端接口，需要把流式响应接到 X 组件上。
- 用：需要集中处理累计文本推送、成功收尾、错误归一。
- 用：需要在同一处持有取消句柄，供 `Sender` 的 `onCancel` 调用。
- 不用：后端就是标准 SSE 且不想手写解析，用 `XRequest` 减少样板代码。
- 不用：不要在这里维护 `messages`、当前会话 key、输入框文本。
- 不用：一次性无流式的简单请求可以自研，不必引入 hook。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `useXAgent(options)` | 入参核心是 `request`，可附其他配置 | 1.x 需解构数组，2.x 直接返回对象，以安装版本为准 |
| `request(params, callbacks)` | 发起一次请求，`params` 至少含 `{ message }`，可带业务字段 | 由 `useXChat` 的 `onRequest` 间接触发，不要渲染期调用 |
| `callbacks.onUpdate(chunk)` | 流式片段 | 必须传累计全量文本，传增量会导致文字重复 |
| `callbacks.onSuccess(result)` | 成功收尾，传最终文本 | 落库、记账、结束 loading 都放这里 |
| `callbacks.onError(error)` | 失败回调 | 先过滤 `AbortError`，主动中断不算失败 |
| 返回值 | 请求入口与请求中标志 | 字段名随版本变化，以安装版本为准 |

## 使用规范
1. 在 `XProvider` 子树内的页面组件里调用，hook 实例不要跨页面复用。
2. `onUpdate` 每次传累计全量字符串，由 `useXChat` 做差异，组件内不拼接、不 diff。
3. `AbortController` 存 `useRef`，`Sender` 的 `onCancel` 与组件卸载都要 `abort()`。
4. 捕获异常时先判 `error.name === 'AbortError'` 并直接 return，否则中断会弹出错误提示。
5. 非 2xx、空 `body`、解析失败都要转成可读错误交给 `onError`，不要静默吞掉。
6. `request` 里读配置要用 ref 或参数传入，避免闭包拿到上一轮的旧模型/旧开关。
7. `finally` 里清空 abort 引用，防止停止按钮对已结束请求再次 abort。
8. 多会话场景每个会话各自实例化，不要用同一个 agent 同时跑两个请求。

## 反例
```tsx
// 错误：onUpdate 传增量，中断被当成失败，且 abort 句柄没有保存
const agent = useXAgent({
  request: async ({ message }, { onUpdate, onError }) => {
    const res = await fetch('/api/chat', { method: 'POST', body: JSON.stringify({ message }) });
    for await (const chunk of res.body as never) onUpdate(chunk); // 增量被当全量
  },
});
```

## 示例
```tsx
import { useXAgent, useXChat } from '@ant-design/x';
import { useRef } from 'react';

export function useChatAgent() {
  const abortRef = useRef<AbortController | null>(null);

  const agent = useXAgent({
    request: async ({ message }, { onUpdate, onSuccess, onError }) => {
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          onUpdate(acc); // 累计全量，不是增量
        }
        onSuccess(acc);
      } catch (error) {
        if ((error as Error).name === 'AbortError') return; // 主动中断不算失败
        onError(error as Error);
      } finally {
        abortRef.current = null;
      }
    },
  });

  const chat = useXChat({ agent });
  return { ...chat, abortRef };
}
```
