---
skill: ant-design-react
title: Steps
category: 导航
names: [Steps]
summary: 线性流程的步骤条，展示当前进度与各环节状态，用于向导与审批流
---

# `Steps`

> 返回目录：[index.md](../index.md)

## 用途
展示一个线性流程走到了哪一步，例如提交向导、审批流转、部署进度。视觉上是带序号圆点的横向或纵向链条，已完成节点打勾、当前节点高亮、失败节点标红。

## 何时使用 / 何时不用
- 用：流程步骤固定且顺序不可跳跃（下单、审批）。
- 用：需要让用户知道「还剩几步」。
- 用：多步表单向导，配合上一步/下一步。
- 不用：只是时间顺序的记录 → 用 `Timeline`。
- 不用：步骤需要自由跳转、无先后 → 用 `Tabs`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `current` | 当前步骤下标，从 `0` 开始 | 从 1 开始会整体错一位 |
| `items` | `{ title, description, icon, status }[]` | 顺序即流程顺序，不要动态打乱 |
| `status` | `wait` / `process` / `finish` / `error` | 只有当前步骤需要显式 `error` |
| `onChange` | 允许点击切换步骤 | 不传则不可点，适合只读流程 |
| `direction` | `horizontal` / `vertical` | 步骤带描述时用 `vertical` |
| `percent` | 当前步骤的进度百分比 | 适合上传/部署这类耗时步骤 |

## 使用规范
1. 具名导入 `import { Steps } from 'antd'`，`items` 用 `useMemo` 缓存避免每帧重建。
2. `current` 从 0 开始计数，接口返回的「第几步」要先减 1，否则高亮错位。
3. 失败时把 `status="error"` 设在当前步骤的 `items` 项上，并给出重试入口，不要只标红。
4. 步骤标题保持 2~6 字，描述放 `description`，标题过长横向排列会挤压。
5. 向导场景每一步都要能回退，回退时同步回填表单值，别让用户重填。
6. 移动端或步骤带描述时改 `direction="vertical"`，横向在窄屏会被压缩成两行。

## 反例
```tsx
// 错误：current 传后端返回的 1-based 序号；流程失败只标红不提供重试
<Steps current={apiStep} items={items} />
```

## 示例
```tsx
import { Button, Steps } from 'antd';
import { useState } from 'react';
const steps = [
  { title: '填写信息', description: '主体与联系人' },
  { title: '上传材料', description: '营业执照等' },
  { title: '提交审核', description: '1~2 个工作日' },
];

export function SubmitWizard() {
  const [current, setCurrent] = useState(0);
  return (
    <>
      <Steps current={current} items={steps} size="small" />
      <div style={{ marginTop: 24 }}>
        <Button disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>上一步</Button>
        <Button type="primary" disabled={current === steps.length - 1}
          onClick={() => setCurrent((c) => c + 1)} style={{ marginLeft: 8 }}>
          下一步
        </Button>
      </div>
    </>
  );
}
```
