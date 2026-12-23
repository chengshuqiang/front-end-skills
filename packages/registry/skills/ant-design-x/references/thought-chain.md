---
skill: ant-design-x
title: ThoughtChain
category: 推理与工具
names: [ThoughtChain]
summary: 按步骤展示推理过程与工具调用，用状态图标反映每步真实执行结果
---

# `ThoughtChain`

> Ant Design X（ant-design-x）· 分类：推理与工具
> 返回目录：[index.md](../index.md)

## 用途
把「模型先查什么、再算哪一步」按顺序显示成竖向步骤链，每步带状态图标。
它只是步骤列表的呈现层，状态与文案由外部数据驱动，不自己判断进度。
通常放在助手气泡上方或折叠区，长链收起只露当前步骤。

## 何时使用 / 何时不用
- 用：一次回答涉及多个工具调用（检索、计算、数据库查询），需要让用户看到进展。
- 用：步骤状态需要实时更新（等待、执行中、成功、失败）。
- 用：步骤较多，需要折叠以免挤掉正文。
- 不用：不要用它展示模型原始思维链或内部提示词，只展示可对外说明的步骤。
- 不用：只有一步的简单调用直接用 `Notification` 或一行文案。
- 不用：需要并行分支、依赖关系图时用 `Mermaid` 或自研拓扑视图。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | 步骤数组，项含 `key`、`title`、`description`、`status`、`icon`、`content` | `key` 用步骤 id，不要用下标 |
| `status`（item） | `'pending'` / `'loading'` / `'success'` / `'error'` | 由真实执行结果驱动，禁止提前置成功 |
| `collapsible` | 是否可折叠，折叠时只显示标题区 | 长链必开，短链开反而多一次点击 |
| `content`（item） | 步骤展开后的详细内容 | 放工具入参摘要或结果片段，别放全量日志 |
| `size` | 步骤间距与图标尺寸 | 具体取值随版本变化，以安装版本为准 |

## 使用规范
1. 包在 `XProvider` 子树内，状态色用主题语义色，不要写死红绿十六进制。
2. `items` 由工具调用事件流派生，每来一个事件只更新对应步骤，不要整链重建。
3. 步骤状态必须与真实执行同步：发起时 `loading`，拿到结果才 `success`，异常 `error`。
4. `description` 里显示工具名与关键参数摘要，但不要泄露密钥、内网地址、用户隐私字段。
5. 用户没要求「看过程」时默认折叠，只保留当前执行步骤，避免正文被推得很远。
6. 中途中断后未完成的步骤要标为 `pending` 或直接截断，不要留一个永久转圈。
7. 失败步骤要有可读原因与重试入口，重试后从该步骤开始而不是整条重来。
8. 文案使用中性描述（「检索知识库」「计算合计」），不要复述模型内心独白。

## 反例
```tsx
// 错误：请求刚发出就把全部步骤标成 success，中断后仍停在 loading
const items = steps.map((s) => ({ key: s.name, title: s.name, status: 'success' }));
```

## 示例
```tsx
import { ThoughtChain } from '@ant-design/x';
import { useMemo } from 'react';

type Step = {
  id: string;
  title: string;
  detail?: string;
  status: 'pending' | 'loading' | 'success' | 'error';
};

export function ToolTrace({ steps, running }: { steps: Step[]; running: boolean }) {
  const items = useMemo(
    () =>
      steps.map((step) => ({
        key: step.id,                       // 步骤 id，稳定且唯一
        title: step.title,
        description: step.detail ?? '',
        status: step.status,                 // 真实执行状态，不要乐观置成功
        content: step.detail ? <pre>{step.detail}</pre> : undefined,
      })),
    [steps],
  );

  return <ThoughtChain items={items} collapsible={steps.length > 3} />;
}
```
