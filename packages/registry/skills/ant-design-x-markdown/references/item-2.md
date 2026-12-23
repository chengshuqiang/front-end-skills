---
skill: ant-design-x-markdown
title: 复制能力
category: 代码高亮与重型渲染
names: [复制能力]
summary: 代码块头部的复制入口，复制原文并覆盖剪贴板不可用的降级
---

# `复制能力`

> 返回目录：[index.md](../index.md)

## 用途

代码块头部的复制入口：把用户看到的代码原样放进剪贴板。流式场景下代码还在增长，复制要取当前快照而不是渲染结果；`navigator.clipboard` 在非安全上下文不可用，必须有降级与可见反馈，否则用户只会觉得"按钮坏了"。

## 何时使用 / 何时不用

**用**
- 代码块需要一键复制。
- 回答里代码较长、用户需要粘贴到编辑器继续改。
- 需要给复制成功与失败都提供反馈。

**不用**
- 需要复制为带样式的富文本：用专门的导出能力。
- 只想复制整条回答：用消息级复制按钮，不要逐个代码块点。
- 内容含敏感字段：复制前先脱敏，或干脆不提供该入口。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| 复制来源 | `code` 映射提升上来的原文字符串 | 不要读渲染后的 DOM |
| 主路径 | `navigator.clipboard.writeText(code)` | 仅安全上下文可用 |
| 降级 | `document.execCommand('copy')` + 临时 textarea | 仍失败时给出明确提示 |
| 状态反馈 | 按钮文案切换或 `aria-live` | 静默成功同样算体验缺陷 |
| 无障碍 | `aria-label="复制代码"` | 图标按钮否则只被读成"按钮" |

## 使用规范

1. 复制原文，不要复制 `innerHTML` 或高亮后的节点，否则会带上 `<span class="token-...">` 之类的标签。
2. 不要从 `pre` 的 `textContent` 取文本：行号、语言标签、"复制"按钮文案都会被一起复制走。
3. `writeText` 失败要降级 `execCommand('copy')` 并提示，非安全上下文（http）下主路径一定不可用。
4. 成功与失败都要有可见反馈，推荐按钮文案短暂切换，同时给读屏一个 `aria-live` 区域。
5. 需要带语言标识时在反馈里说明（例如追加围栏标记），避免用户粘贴后语法识别错乱。
6. 反馈用的定时器在卸载时清理，避免卸载后 `setState` 告警。

## 反例

```tsx
// 错误：复制渲染结果，带上高亮标签与行号
const copy = () => navigator.clipboard.writeText(preRef.current!.textContent!);
```

## 示例

```tsx
import { useEffect, useRef, useState } from 'react';

export function CopyCodeButton({ code }: { code: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'fail'>('idle');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code); // 复制原文
      setState('done');
    } catch {
      // 非安全上下文降级：临时 textarea + execCommand
      const el = document.createElement('textarea');
      el.value = code;
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand('copy');
      el.remove();
      setState(ok ? 'done' : 'fail');
    }
    timer.current = window.setTimeout(() => setState('idle'), 1500);
  }

  return (
    <button type="button" aria-label="复制代码" onClick={copy}>
      {state === 'done' ? '已复制' : state === 'fail' ? '复制失败' : '复制'}
    </button>
  );
}
```
