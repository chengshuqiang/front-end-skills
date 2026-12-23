---
skill: ant-design-x
title: Suggestion
category: 对话容器与消息
names: [Suggestion]
summary: 输入框旁的追问联想，选中后回填到 Sender 的受控输入值
---

# `Suggestion`

> Ant Design X（ant-design-x）· 分类：对话容器与消息
> 返回目录：[index.md](../index.md)

## 用途
围绕输入框展示的候选追问，帮助用户在上一轮回答后继续对话。它包裹 `Sender`，在输入区上方浮出若干条可点击的建议。
选中只负责「回填文本」，是否发送由用户决定，避免误触直接产生请求。

## 何时使用 / 何时不用
- 用：一轮回答结束后，给出 2~4 条贴近上下文的追问。
- 用：用户不知道下一步问什么，需要轻量提示。
- 用：输入框需要统一宽度的整块建议条（`block`）。
- 不用：需要用户从固定选项中选择并提交时，用 `Select` 或 `Radio`。
- 不用：空态首屏的多组引导用 `Prompts`，`Suggestion` 更适合会话进行中。
- 不用：需要搜索过滤的长候选列表，用 antd `AutoComplete`。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | `string[]` 或 `{ label, value }[]` | `value` 回填输入框，`label` 仅展示 |
| `onSelect` | `(value: string) => void` | 只回填，不直接发请求 |
| `block` | 建议条是否撑满容器宽度 | 与 `Sender` 同宽时开启 |
| `children` | 被包裹的输入组件，通常是 `Sender` | 不包 `Sender` 时需要自行对齐宽度 |

## 使用规范
1. 与 `Sender` 一同位于 `XProvider` 子树内，浮层宽度、圆角跟随主题。
2. `onSelect` 只把 `value` 写进 `Sender` 的受控 `value`，发送仍由用户按发送键，避免误触扣费。
3. 联想内容必须随上下文变化（依据上一条回答或当前草稿生成），不能首轮写死一批文案。
4. 消息状态由 `useXChat` 管理；建议列表是页面派生数据，用 `useMemo` 计算，不要塞进 `messages`。
5. 流式生成中不展示建议，等 `status === 'success'` 且内容稳定后再出现，避免建议与半截回答不匹配。
6. 多会话切换时清空上一会话的建议（按会话 key 存储），否则会出现跨会话的错提示。
7. 点击后把焦点交回输入框并把光标放到末尾，减少二次点击。
8. 建议最多 2~4 条，超过时改用 `Prompts` 或折叠面板。

## 反例
```tsx
// 错误：选中即发送，且建议写死，与当前上下文无关
<Suggestion items={['继续', '展开讲讲']} onSelect={(v) => onRequest({ message: v })} block>
  <Sender onSubmit={send} />
</Suggestion>
```

## 示例
```tsx
import { Sender, Suggestion } from '@ant-design/x';
import { useMemo, useState } from 'react';

export function ChatInput({
  lastAnswer,
  isRequesting,
  onSend,
  onStop,
}: {
  lastAnswer: string;
  isRequesting: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}) {
  const [text, setText] = useState('');
  // 依据上一轮回答派生建议，生成中不给建议
  const items = useMemo(
    () => (lastAnswer && !isRequesting ? [`用示例说明：${lastAnswer.slice(0, 12)}…`, '给出边界情况'] : []),
    [lastAnswer, isRequesting],
  );

  return (
    <Suggestion items={items} block onSelect={(value) => setText(value)}>
      <Sender
        value={text}
        onChange={setText}
        loading={isRequesting}
        onSubmit={(value) => {
          onSend(value);   // 上层调用 useXChat 的 onRequest
          setText('');     // 受控值显式清空
        }}
        onCancel={onStop}
      />
    </Suggestion>
  );
}
```
