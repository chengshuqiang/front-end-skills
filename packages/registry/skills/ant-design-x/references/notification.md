---
skill: ant-design-x
title: Notification
category: 推理与工具
names: [Notification]
summary: 会话内的非阻塞提示条，用于模型降级、配额不足、上下文截断等状态告知
---

# `Notification`

> Ant Design X（ant-design-x）· 分类：推理与工具
> 返回目录：[index.md](../index.md)

## 用途
在对话流内部告知一件不影响继续使用的事：模型被降级、上下文被截断、额度快用尽。
它是行内提示条，不打断操作，可关闭或直接给一个重试入口。
与页面顶部的全局消息（antd `message`）不同，它属于某次会话上下文。

## 何时使用 / 何时不用
- 用：本次回答由备用模型生成，需要提示质量可能下降。
- 用：历史消息被截断，只带了最近 N 轮进入上下文。
- 用：剩余配额、速率限制接近阈值，需要提醒但不阻断。
- 不用：请求彻底失败且必须用户处理时，用消息错误态加重试按钮或阻塞式 `Modal`。
- 不用：操作成功之类的一次性反馈用 antd `message`，不必占对话空间。
- 不用：同一次生成里同类提示只留一条，重复渲染会变成刷屏。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `message` | 通知正文 | 一句话写清「发生了什么 + 有何影响」 |
| `status` | `'info'` / `'success'` / `'warning'` / `'error'` | 按语义映射，不要一律用 error |
| `title` / `icon` | 可选标题与自定义图标 | 字段与组合方式以安装版本为准 |
| `open` / `onClose` | 受控显隐与关闭回调 | 受控后必须处理 `onClose`，否则关不掉 |
| 操作区 | 右侧放「重试」「查看详情」等入口 | 能重试的提示优先给按钮，不要只给文案 |

## 使用规范
1. 包在 `XProvider` 子树内，颜色取 `status` 对应的主题语义色，不写死十六进制。
2. 通知由页面状态驱动并和会话 key 绑定，切换会话后不要沿用上一个会话的提示。
3. 同一次请求内同类提示要合并去重（例如按 code 去重），避免每次流式片段都新增一条。
4. 提示不能替代错误态：请求失败仍要把消息 `status` 置为失败并给重试入口。
5. 文案里不要暴露内部错误原文、模型名之外的供应商细节与鉴权信息。
6. 可关闭的通知关闭后要记录，重渲染不要又弹回来。
7. 提示文案保持一行到两行，超过就收敛成「查看详情」，否则会挤压消息区高度。
8. 与流式区域并列渲染时加 `aria-live="polite"`，让读屏用户能感知状态变化。

## 反例
```tsx
// 错误：每个流式片段都 push 一条通知，同一原因重复十几次
{chunks.map((c) => c.fallbackModel && <Notification status="warning" message="模型已降级" />)}
```

## 示例
```tsx
import { Notification } from '@ant-design/x';
import { useMemo, useState } from 'react';

type Notice = { code: 'degraded' | 'truncated' | 'quota'; text: string };

const STATUS = { degraded: 'warning', truncated: 'info', quota: 'warning' } as const;

export function SessionNotices({ notices }: { notices: Notice[] }) {
  const [closed, setClosed] = useState<string[]>([]);

  // 按 code 去重，同类提示只留一条
  const visible = useMemo(() => {
    const seen = new Set<string>();
    return notices.filter((n) => {
      if (closed.includes(n.code) || seen.has(n.code)) return false;
      seen.add(n.code);
      return true;
    });
  }, [closed, notices]);

  return (
    <div aria-live="polite">
      {visible.map((notice) => (
        <Notification
          key={notice.code}
          status={STATUS[notice.code]}
          message={notice.text}
          onClose={() => setClosed((prev) => [...prev, notice.code])}
        />
      ))}
    </div>
  );
}
```
