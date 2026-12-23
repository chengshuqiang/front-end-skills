---
skill: ant-design-react
title: Result
category: 反馈
names: [Result]
summary: 整页或整块的结果反馈页，用于成功、失败、404 与无权限等终态
---

# `Result`

> 返回目录：[index.md](../index.md)

## 用途
在一个流程结束或页面无法继续时给出终态反馈，例如提交成功、支付失败、404、无权限。视觉上是居中的状态插图 + 标题 + 说明 + 操作按钮。

## 何时使用 / 何时不用
- 用：表单/订单提交完成，需要引导下一步。
- 用：403、404、500 等整页错误。
- 用：无搜索结果或权限不足的整块占位。
- 不用：区块内的空数据 → 用 `Empty`。
- 不用：一次动作的短提示 → 用 `message`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `status` | `success` / `error` / `info` / `warning` / `404` / `403` / `500` | 决定插图与默认标题 |
| `title` | 主标题 | 用业务语言描述结果 |
| `subTitle` | 副标题说明 | 写清原因与下一步 |
| `extra` | 操作区节点 | 放主操作，如「返回列表」 |
| `icon` | 自定义图标 | 会覆盖 `status` 的插图 |
| `children` | 自定义内容区 | 需要展示单据信息时用 |

## 使用规范
1. 具名导入 `import { Result } from 'antd'`，`status` 用语义值而不是自己传图标。
2. `extra` 必须给明确出路：成功给「查看详情」，失败给「重试 / 联系客服」，不要只放一个「返回」。
3. 错误页要显示可复制的错误码或追踪 id，方便用户反馈问题。
4. 404/403 用 `Result` 而不是空白页，但要在路由层兜底，避免用户点进死链。
5. 一块内容区最多出现一个 `Result`，多处会稀释信息；区块内空态用 `Empty`。
6. 结果页不要承载复杂表单，需要继续填写时用 `Modal` 或跳转到编辑页。

## 反例
```tsx
// 错误：失败页只给一个「返回」，用户不知道能否重试；错误信息不可复现
<Result status="error" title="提交失败" extra={<Button>返回</Button>} />
```

## 示例
```tsx
import { Button, Result, Space, Typography } from 'antd';

export function SubmitResult({ traceId, onRetry }: { traceId: string; onRetry: () => void }) {
  return (
    <Result
      status="error"
      title="提交失败"
      subTitle="网络异常或服务暂时不可用，请稍后重试。"
      extra={
        <Space>
          <Button type="primary" onClick={onRetry}>重新提交</Button>
          <Button>返回列表</Button>
        </Space>
      }
    >
      <Typography.Text type="secondary" copyable={{ text: traceId }}>
        追踪 ID：{traceId}
      </Typography.Text>
    </Result>
  );
}
```
