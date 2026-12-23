---
skill: antd-mobile
title: Result
category: 布局
names: [Result]
summary: 流程结果页展示成功、失败、审核中等状态，并给出下一步入口
---

# `Result`

> 返回目录：[index.md](../index.md)

## 用途
在流程结束节点（提交、支付、审核、申请）用统一版式告诉用户「发生了什么、接下来做什么」。它用状态图标 + 标题 + 描述 + 操作按钮构成一个完整的结果页，避免每个流程页各写一套成功提示。移动端常作为独立路由页，也可内嵌在流程页中部。

## 何时使用 / 何时不用
- 用：表单提交成功、订单支付完成、退款申请已受理等流程终止节点。
- 用：审核中、待处理等中间状态需要解释清楚下一步。
- 用：失败结果需要给出「重试 / 联系客服」两个出口。
- 不用：轻量操作结果（已复制、已收藏），用 `Toast` 即可。
- 不用：需要用户当场做选择才能继续（确认删除），用 `Dialog.confirm`。
- 不用：页面的默认空态（暂无数据），用 `ErrorBlock status="empty"`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `status` | `success` / `error` / `info` / `waiting` / `warning` | 决定图标与主色，必须与真实结果一致 |
| `title` | 主标题 | 一句话说明结果，如「申请已提交」 |
| `description` | 补充说明 | 写清后续时间与操作，避免用户反复问客服 |
| `icon` | 自定义图标节点 | 传 `antd-mobile-icons` 节点替换内置图标 |
| `children` | 操作区 | 放 1~2 个按钮，主次分明 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则状态图标与标题间距异常。
2. `status` 的取值必须由真实接口结果驱动，禁止在前端把失败展示成 `success` 掩盖问题。
3. 成功页必须给「下一步」入口（查看订单 / 返回首页），只放一个「返回」会让用户无路可走。
4. 结果页通常是独立路由，返回手势要处理：支付完成页禁止回退到支付页，需 `replace` 跳转而非 `push`。
5. 操作按钮要防重复点击，提交类按钮加 `loading`，避免用户连点产生重复申请。
6. 结果页内容要能在小屏一屏内看完，文案超过四行时说明该拆页或改折叠说明。
7. 底部操作区要留安全区（`env(safe-area-inset-bottom)`），否则按钮贴着手势条。
8. 埋点上报放在结果页挂载时触发一次，不要在渲染函数里调用导致重复上报。

## 反例
```tsx
// 错误：成功页只有一个"返回"，用户不知道下一步；按钮没防重复点击
<Result status="success" title="提交成功">
  <Button onClick={() => history.back()}>返回</Button>
</Result>
```

## 示例
```tsx
import { Button, Result, Space } from 'antd-mobile';
import { useNavigate } from 'react-router-dom';

export function ApplyResult({ orderId }: { orderId: string }) {
  const navigate = useNavigate();

  return (
    <div style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <Result
        status="success"
        title="申请已提交"
        description="预计 1 个工作日内完成审核，结果将通过站内消息通知"
      >
        <Space direction="vertical" block>
          {/* 主操作：查看进度 */}
          <Button block color="primary" size="large" onClick={() => navigate(`/order/${orderId}`, { replace: true })}>
            查看申请进度
          </Button>
          {/* 次操作：回首页 */}
          <Button block fill="none" onClick={() => navigate('/', { replace: true })}>
            返回首页
          </Button>
        </Space>
      </Result>
    </div>
  );
}
```
