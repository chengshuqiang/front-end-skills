---
skill: ant-design-x
title: Sender
category: 输入与附件
names: [Sender]
summary: 对话页唯一的输入入口，负责文本录入、提交、生成中切换为停止并触发中断
---

# `Sender`

> Ant Design X（ant-design-x）· 分类：输入与附件
> 返回目录：[index.md](../index.md)

## 用途
用户提问的唯一入口：多行输入、前缀工具、后缀发送键、可选语音。
提交交给 `onSubmit`，生成中把 `loading` 置真，发送键变成停止键并触发 `onCancel`。
它不管理消息、不发请求，输入文本属于页面受控状态。

## 何时使用 / 何时不用
- 用：任何对话页的底部输入区，单会话与多会话都需要一个。
- 用：需要生成中可中断，让用户随时停掉流式输出。
- 用：需要在输入框区域附加模型选择、附件、语音等入口。
- 不用：需要一个完整的表单提交（多字段校验）时用 antd `Form` 自研。
- 不用：搜索框、命令面板这类一次命中即跳转的输入用 `Input`，不需要生成态。
- 不用：不要在页面上出现两个 `Sender`，输入源必须唯一。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` / `onChange` | 受控输入文本 | 必须受控，便于提交后清空与失败回填 |
| `onSubmit` | 提交回调，入参为当前文本 | 里面先 trim 判空，再调 `onRequest` |
| `loading` | 生成中，发送键变停止键 | 由 `useXChat` 的 `isRequesting` 直接给 |
| `onCancel` | 点击停止时触发 | 这里 `abortRef.current?.abort()`，不要清空消息 |
| `placeholder` | 占位文案 | 分场景写，如「继续追问」/「生成中可停止」 |
| `prefix` / `suffix` | 输入框内前置、后置插槽 | 附件、工具、语音放这里，别遮挡输入 |
| `header` | 输入区顶部配置条 | 常放 `Sender.Header` |
| `allowSpeech` | 是否开启语音输入 | 需要浏览器权限，失败要降级为键盘输入 |
| `submitType` | 回车发送还是 `Shift+Enter` 发送 | 多行场景选 `shiftEnter`，具体取值以安装版本为准 |

## 使用规范
1. 包在最外层 `XProvider` 子树内，输入区高度与圆角走主题 token。
2. `value` 受控：提交后清空，请求失败要把原文回填，不能让用户重打一遍。
3. `loading` 必须与真实请求状态同源（`isRequesting`），不要自己 `setTimeout` 复位。
4. `onCancel` 只中断请求，保留已生成的部分内容，消息状态回落为可重试。
5. `AbortController` 存 `useRef`，点击停止与组件卸载都要 abort，卸载时避免写回已卸载组件。
6. 生成中 `onSubmit` 不应该再发新请求，需在提交入口判断 `isRequesting` 并直接返回。
7. 纯图标按钮补 `aria-label`（发送、停止），停止键要与发送键有明显视觉区分。
8. 输入框内不要做 Markdown 实时预览，预览放消息区，输入区只保留纯文本编辑。

## 反例
```tsx
// 错误：loading 自己 setTimeout 复位；onCancel 只清空文本，请求仍在跑
<Sender
  loading={fakeLoading}
  onSubmit={(text) => { onRequest({ message: text }); setTimeout(() => setFakeLoading(false), 800); }}
  onCancel={() => setText('')}
/>
```

## 示例
```tsx
import { Sender } from '@ant-design/x';
import { useState, type RefObject } from 'react';

type Props = {
  isRequesting: boolean;
  onRequest: (params: { message: string }) => void;
  abortRef: RefObject<AbortController | null>;
};

export function Composer({ isRequesting, onRequest, abortRef }: Props) {
  const [text, setText] = useState('');

  const submit = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || isRequesting) return; // 生成中不叠发新请求
    onRequest({ message: trimmed });
    setText(''); // 提交成功才清空，失败时保留原文
  };

  return (
    <Sender
      value={text}
      onChange={setText}
      loading={isRequesting}
      placeholder={isRequesting ? '生成中，可点击停止' : '输入问题，回车发送'}
      onSubmit={submit}
      onCancel={() => abortRef.current?.abort()} // 只中断请求，不丢已生成内容
    />
  );
}
```
