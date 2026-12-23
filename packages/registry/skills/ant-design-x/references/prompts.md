---
skill: ant-design-x
title: Prompts
category: 对话容器与消息
names: [Prompts]
summary: 空态或侧栏的预设提问卡片，点击后作为用户消息触发一次请求
---

# `Prompts`

> Ant Design X（ant-design-x）· 分类：对话容器与消息
> 返回目录：[index.md](../index.md)

## 用途
把常见问题做成可点击的卡片，降低用户组织提问的成本。通常放在会话空态（`Welcome` 的 `extra`）或输入框上方的推荐区。
点击只是「代用户输入」，请求仍要走 `useXChat` 的 `onRequest`，让问题真实进入消息流。

## 何时使用 / 何时不用
- 用：新会话空态，引导用户发起第一句提问。
- 用：功能有固定入口（总结文档、翻译、写 SQL），用预设问法降低门槛。
- 用：侧栏或抽屉展示一组能力示例，点击即发送。
- 不用：需要多步表单收集信息时，用 `Sender` 或 antd `Form`，不要用预设卡片堆参数。
- 不用：不要在会话进行中用它替代 `Suggestion`，追问联想用 `Suggestion`。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | `{ key, label, description, icon, disabled }[]` | `key` 唯一；`label` 即发送内容 |
| `onItemClick` | `(info: { data }) => void` | 从 `info.data.label` 取文案送 `onRequest` |
| `wrap` | 是否自动换行排列 | 卡片较多时开启，避免横向溢出 |
| `vertical` | 是否纵向排列 | 侧栏窄容器用纵向 |
| `title` | 分组标题 | 文案要说明这组问题的用途 |

## 使用规范
1. 必须位于 `XProvider` 子树内，卡片配色与圆角跟随 `theme.token`。
2. 点击后必须走 `useXChat` 的 `onRequest({ message })`，让提问写入消息流；不能只发 `fetch`，否则消息区是空的。
3. 消息状态由 `useXChat` 管理，本组件不持有任何会话数据。
4. 渲染条件绑定 `messages.length === 0`，有消息后隐藏或折叠，避免与消息流重复。
5. 文案必须与真实能力一致，不要写做不到的承诺（如「任意文件都能读」）。
6. 请求中禁止重复点击：`onRequest` 返回后或 `isRequesting` 为真时禁用整组卡片。
7. 点击后若正在流式，先 `abort()` 旧请求再发起，避免两条回答交错写入同一条消息。
8. `items` 用 `useMemo` 声明，避免父级重渲染导致卡片闪烁。

## 反例
```tsx
// 错误：只发请求不写消息，用户看不到自己的提问；且请求中仍可重复点击
<Prompts items={presets} onItemClick={({ data }) => fetch('/api/chat', { body: String(data.label) })} />
```

## 示例
```tsx
import { Prompts, Welcome } from '@ant-design/x';
import { BulbOutlined, FileTextOutlined } from '@ant-design/icons';
import { useMemo } from 'react';

const presets = [
  { key: 'summary', label: '帮我总结这段需求文档', icon: <FileTextOutlined />, description: '提取要点与待确认项' },
  { key: 'review', label: '按团队规范审查这段代码', icon: <BulbOutlined />, description: '指出风险与改法' },
];

export function EmptyGuide({
  isRequesting,
  onAsk,
}: {
  isRequesting: boolean;
  onAsk: (text: string) => void;
}) {
  const items = useMemo(() => presets.map((p) => ({ ...p, disabled: isRequesting })), [isRequesting]);

  return (
    <Welcome
      icon={<BulbOutlined />}
      title="前端助手"
      description="基于团队组件库规范回答问题"
      extra={
        <Prompts
          wrap
          items={items}
          onItemClick={({ data }) => {
            if (isRequesting) return;
            onAsk(String(data.label));   // 上层调用 useXChat 的 onRequest
          }}
        />
      }
    />
  );
}
```
