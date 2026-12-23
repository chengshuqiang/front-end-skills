---
skill: ant-design-react
title: Mentions
category: 数据录入
names: [Mentions]
summary: 支持 @ 提及的文本输入框，用于评论、协作备注与消息体中的定向提醒
---

# `Mentions`

> 返回目录：[index.md](../index.md)

## 用途
在文本输入中支持 `@` 唤起候选人列表，选中后插入带高亮的提及项。视觉上是一个多行文本框，输入 `@` 弹出浮层面板，常用于评论、工单备注、IM 消息。

## 何时使用 / 何时不用
- 用：评论/备注需要提醒特定成员（`@张三`）。
- 用：需要在文本中插入可识别的实体（工单号、文档引用）。
- 用：提及列表来自远程搜索。
- 不用：只是普通多行文本 → 用 `Input.TextArea`。
- 不用：需要结构化选择成员（不是文本混排）→ 用 `Select` 多选。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` + `onChange(text)` | 受控值，回调是整段纯文本 | 类型是 `string`，不是数组 |
| `options` | `{ value, label }[]` 候选人 | `label` 才是展示名，`value` 为插入值 |
| `prefix` | 触发字符，可为字符串数组 | 默认 `'@'`，多字符会被识别为整体 |
| `split` | 提及结束符 | 默认 `' '`，设为空串则一直延续到行尾 |
| `onSelect(option)` | 选中提及项的时机 | 在这里回填 id 映射，提交时再解析 |
| `filterOption` | 本地过滤函数 | 远程搜索时必须返回 `false` |

## 使用规范
1. 具名导入 `import { Mentions } from 'antd'`，选项类型用 `MentionsProps['options']`。
2. `value` 是纯文本字符串：只拿文本无法还原被提及人 id，需在 `onSelect` 里维护「展示名 → id」映射。
3. `options` 用 `useMemo` 或提到组件外，渲染期重建会让面板在输入时闪烁。
4. 提交前用正则从文本里反向抽取 `@xxx` 并与映射表比对，丢弃已失效的成员。
5. 远程搜索设 `filterOption={false}`，否则本地再过滤一遍会得到空列表。
6. 受控值由用户自由输入，写入后端前必须转义，渲染时不要用 `dangerouslySetInnerHTML`。

## 反例
```tsx
// 错误：把 onChange 的参数当数组处理；options 内联创建导致面板闪烁
<Mentions value={members} onChange={(list) => setMembers(list)} options={users.map(toOption)} />
```

## 示例
```tsx
import { Mentions } from 'antd';
import { useState, type ChangeEvent } from 'react';

export function CommentBox({ users, onSend }: { users: { id: string; name: string }[]; onSend: (t: string) => void }) {
  const [text, setText] = useState('');
  return (
    <Mentions
      value={text}
      rows={3}
      placeholder="输入 @ 提醒成员"
      options={users.map((u) => ({ value: u.id, label: u.name }))}
      filterOption={(input, option) => (option?.label as string)?.includes(input) ?? false}
      onChange={(next: string) => setText(next)}
      onBlur={() => onSend(text)}
    />
  );
}
```
