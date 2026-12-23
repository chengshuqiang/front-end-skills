---
skill: ant-design-mini
title: Result
category: 布局
names: [Result]
summary: 流程结果页，type 表达成功失败并必须给出下一步入口而非只有返回
---

# `Result`

> Ant Design Mini（ant-design-mini）· 分类：布局
> 返回目录：[index.md](../index.md)

## 用途

提交类流程的落地页：支付成功、提交失败、审核中。用 `type` 决定图标与语义色，配合标题、说明与操作区，把"发生了什么 + 接下来做什么"一次讲清。

## 何时使用 / 何时不用

**用**
- 支付/提交/签约完成后的结果页。
- 流程失败且需要给出原因与重试入口。
- 审核中、等待处理等需要说明后续动作的中间态。

**不用**
- 轻量操作结果（复制成功）：改用 `my.showToast`，或用受控 `Toast` 组件。
- 页面内区块的空数据：改用 `Empty`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `type` | `success` / `error` / `info` / `waiting` | 取值以安装版本为准 |
| `title` | 主标题，如"支付成功" | 不超过 12 字 |
| `message` | 说明文案 | 可含金额、订单号 |
| 默认插槽 | 自定义内容（订单摘要） | 不要塞长列表 |
| 底部插槽 | 操作按钮区 | 必须放下一步入口 |

## 使用规范

1. `usingComponents` 写 `"ant-result": "antd-mini/es/Result/index"`，结果页单独成页时随该页面分包引入。
2. 结果页必须给下一步入口（查看订单、返回首页、重新支付），只放"返回"会让用户卡在流程中间。
3. `type` 与真实结果一致：失败不要用 `info` 弱化，用户会误认为成功。
4. 支付回跳进入结果页时必须以服务端查询结果为准，不要用 URL 参数判定成功——参数可伪造。
5. 进入结果页用 `redirectTo` 替换当前页，避免用户返回到待支付的中间态。
6. 失败页要写可行动的原因（"银行卡余额不足"），不要只写"操作失败"；金额、订单号支持复制时两端剪贴板 API 不同需封装。

## 反例

```js
// 错误：用 URL 参数直接判定支付成功，参数可伪造
onLoad(query) { if (query.status === 'success') this.setData({ type: 'success' }); }
```

```xml
<!-- 错误：结果页只有返回，用户不知道去看订单还是重试 -->
<ant-result type="success" title="支付成功" />
```

## 示例

```xml
<!-- pages/pay-result/index.axml -->
<ant-result type="{{type}}" title="{{title}}" message="{{message}}">
  <view slot="footer" class="footer">
    <ant-button type="primary" onTap="onViewOrder">查看订单</ant-button>
    <ant-button type="default" onTap="onBackHome">返回首页</ant-button>
  </view>
</ant-result>
```

```js
// pages/pay-result/index.js：结果以服务端查询为准
Page({
  data: { type: 'waiting', title: '查询支付结果', message: '' },
  onLoad(query) { this.queryResult(query.orderNo); },
  async queryResult(orderNo) {
    const res = await my.request({ url: `/api/pay/result?orderNo=${orderNo}` });
    const paid = res.data.status === 'PAID';
    this.setData({ type: paid ? 'success' : 'error', title: paid ? '支付成功' : '支付失败', message: `订单号 ${orderNo}` });
  },
  onViewOrder() { my.redirectTo({ url: '/pages/order/index' }); },
  onBackHome() { my.reLaunch({ url: '/pages/home/index' }); },
});
```
