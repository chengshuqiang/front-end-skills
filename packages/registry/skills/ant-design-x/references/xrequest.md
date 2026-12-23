---
skill: ant-design-x
title: XRequest
category: 全局与 hooks
names: [XRequest]
summary: 内置的 SSE 请求工具，负责发起流式请求、解析分片并回传累计文本
---

# `XRequest`

> Ant Design X（ant-design-x）· 分类：全局与 hooks
> 返回目录：[index.md](../index.md)

## 用途
不想自己写 `ReadableStream` 解析时，用它发起流式请求并拿到分片回调。
它把 SSE/分块响应读出来，通过 `onUpdate`、`onSuccess`、`onError` 交给上层。
自身不维护消息状态，通常嵌在 `useXAgent` 的 `request` 里，或直接替代手写 fetch。

## 何时使用 / 何时不用
- 用：后端返回标准 SSE 或分块文本，不想重复写解码与循环读取。
- 用：需要统一处理请求头、鉴权与错误码转换。
- 用：想把「发请求」从组件里抽出来，集中在一处配置。
- 不用：后端是自定义二进制协议或需要复杂重试策略，手写 fetch 更可控。
- 不用：只需要一次性 JSON 返回、不流式，普通 `fetch` 就够。
- 不用：不要与手写 `AbortController` 混成两套中断机制，只保留一套。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `XRequest(baseURL, options)` | 创建请求器，`baseURL` 为接口地址 | 新版位于 `@ant-design/x-sdk`，import 路径以 `package.json` 为准 |
| `options.headers` | 请求头，放鉴权与 `Content-Type` | 不要在前端日志里打印含 token 的头 |
| `options.callbacks.onUpdate` | 分片回调 | 注意是否为累计全量，接入前先确认语义 |
| `options.callbacks.onSuccess` | 全部完成回调，入参通常为分片集合 | 在这里做落库与状态收尾 |
| `options.callbacks.onError` | 错误回调 | 中断与真实错误要区分处理 |
| 调用方式 | 实例可直接调用或需 `.create()`，随版本不同 | 以安装版本为准 |

## 使用规范
1. 在 `XProvider` 子树内使用（若通过组件树传递），请求器本身不依赖渲染，但实例要稳定。
2. 请求器实例放在 `useRef` 或模块级单例里，不要在渲染中反复创建。
3. `onUpdate` 的语义要核对：若是增量，必须自行累加后再交给 `useXChat`，否则文字重复。
4. 与 `useXAgent` 配合时，只在 `request` 内部调用，不要在组件事件里绕过 hook 直接发。
5. 中断只用一套机制：要么 hook 里持有 `AbortController`，要么用请求器自带的取消方式。
6. `onSuccess` 才清空输入框与结束 loading，`onError` 要保留输入原文供重试。
7. 鉴权 token 过期时统一走 `onError` 并触发刷新，不要在分片里吊着超时。
8. 不要在回调里直接 `setState` 触发整页重渲染，交给 `useXChat` 管理消息即可。

## 反例
```tsx
// 错误：每次渲染新建请求器，且把增量当全量直接塞进消息
export function Chat() {
  const request = XRequest('/api/chat', { callbacks: { onUpdate: (c) => onUpdate(c) } });
  return <button onClick={() => request({ message: '你好' })}>发送</button>;
}
```

## 示例
```tsx
import { useXAgent } from '@ant-design/x';
// 2.x 起从 @ant-design/x-sdk 导入，路径以安装版本为准
import { XRequest } from '@ant-design/x';

export function useSseAgent() {
  return useXAgent({
    request: ({ message }, { onUpdate, onSuccess, onError }) => {
      let acc = ''; // 每次请求独立累加，避免跨请求串文本
      const request = XRequest('/api/chat', {
        headers: { 'Content-Type': 'application/json' },
        callbacks: {
          // 若分片语义是增量，先累加再以累计全量交给上层
          onUpdate: (chunk: string) => {
            acc += chunk;
            onUpdate(acc);
          },
          onSuccess: (chunks: string[]) => onSuccess(acc || chunks.join('')),
          onError: (error: Error) => {
            if (error.name === 'AbortError') return; // 主动中断不算失败
            onError(error);
          },
        },
      });

      request({ message });
    },
  });
}
```
