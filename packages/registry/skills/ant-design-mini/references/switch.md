---
skill: ant-design-mini
title: Switch
category: 数据录入
names: [Switch]
summary: 即时生效开关，checked 配 onChange，请求失败必须回滚避免状态不一致
---

# `Switch`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

表达"开 / 关"两种状态的即时操作：消息推送、指纹登录、夜间模式。它隐含"点了立即生效"，因此请求失败时必须回滚，否则用户看到的状态与服务端不一致。

## 何时使用 / 何时不用

**用**
- 设置项切换后立即调用接口生效。
- 状态只有两种且不需要确认（推送开关、免密支付）。
- 需要加载态提示（请求中不可再次点击）。

**不用**
- "保存后生效"的表单配置：改用 `Checkbox`，开关会让用户以为已生效。
- 危险能力关闭（关闭账号保护）：先用受控 `Dialog`（`visible` + `footer` 按钮）或原生 `my.confirm` 二次确认，再置位。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `checked` | 开关状态，受控 | 初值 `false`，不要传 `undefined` |
| `onChange` | 切换回调，参数为新布尔值 | 回调里先乐观更新再请求 |
| `disabled` | 禁用 | 请求中更推荐用加载态 |
| `loading` | 加载态（部分版本支持） | 不支持时用 `disabled` 兜住 |
| `color` | 开启态颜色 | 主题色统一走 `custom-class` |

## 使用规范

1. `usingComponents` 写 `"ant-switch": "antd-mini/es/Switch/index"`，与所在页面同包声明。
2. `checked` 必须受控：只写 `checked` 不写 `onChange`，开关点了会弹回。
3. 采用乐观更新：先 `setData` 新状态再发请求，失败在 `catch` 中回滚并提示。
4. 请求中拦截重复点击（`loading` 或 `disabled`），否则连续切换产生乱序请求，最终状态不可预期。
5. 页面 `onShow` 以服务端配置刷新一次状态，避免多端操作后本地状态过期。
6. 开关语义与文案一致（"开启后接收营销消息"）；危险能力关闭必须二次确认；两端开关默认尺寸不同，与文字并排时用 `custom-class` 固定高度对齐。

## 反例

```js
// 错误：请求失败没有回滚，界面显示已开启，服务端仍是关闭
onChange(checked) { this.setData({ pushEnabled: checked }); my.request({ url: '/api/push', data: { enabled: checked } }); }
```

## 示例

```xml
<!-- pages/settings/index.axml -->
<ant-list>
  <ant-list-item title="接收推送通知" brief="关闭后将收不到订单与活动提醒">
    <ant-switch slot="extra" checked="{{pushEnabled}}" onChange="onPushChange" />
  </ant-list-item>
</ant-list>
```

```js
// pages/settings/index.js：乐观更新 + 失败回滚 + 防并发
Page({
  data: { pushEnabled: false, pushPending: false },
  async onPushChange(checked) {
    if (this.data.pushPending) return;          // 拦截重复点击
    const prev = this.data.pushEnabled;
    this.setData({ pushEnabled: checked, pushPending: true });
    try {
      await my.request({ url: '/api/push', method: 'POST', data: { enabled: checked } });
    } catch (e) {
      this.setData({ pushEnabled: prev });      // 失败回滚
      my.showToast({ content: '设置失败，请重试', duration: 2000 });
    } finally {
      this.setData({ pushPending: false });
    }
  },
});
```

```js
// 危险能力关闭：二次确认后再置位（支付宝原生确认框，不引入组件）
my.confirm({
  title: '关闭账号保护',
  content: '关闭后异地登录不再提醒',
  confirmButtonText: '关闭',
  success: (res) => { if (res.confirm) this.setData({ protectEnabled: false }); },
});
```
