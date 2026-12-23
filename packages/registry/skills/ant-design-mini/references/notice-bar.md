---
skill: ant-design-mini
title: NoticeBar
category: 数据展示
names: [NoticeBar]
summary: 顶部公告与活动提示条，长文案需滚动或换行，不承载必须处理的错误
---

# `NoticeBar`

> Ant Design Mini（ant-design-mini）· 分类：数据展示
> 返回目录：[index.md](../index.md)

## 用途

页面顶部的轻量提示条：平台公告、活动规则、订单超时提醒。以弱打扰方式把一条说明推到眼前，可点击跳详情、可关闭，长文案支持滚动播放。

## 何时使用 / 何时不用

**用**
- 首页/列表页顶部的运营公告、规则变更提醒。
- 页面内的一次性提示（"当前为测试环境"）。
- 需要用户点击查看详情的活动说明。

**不用**
- 必须用户处理方能继续的错误：改用 `Dialog` 二次确认（`visible` + `footer` 按钮）或页面内错误区，公告条会被滑走。
- 常驻的说明文案：直接用 `Footer` 或普通文本，公告条会稀释注意力。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `title` | 公告文案 | 超过一行时开启滚动或换行 |
| `mode` | 展示模式（可关闭/可点击） | 取值以安装版本为准 |
| `enableMarquee` | 是否跑马灯滚动 | 长文案才开 |
| `onTap` | 点击回调 | 跳详情必须绑 |
| `onClose` | 关闭回调 | 关闭后本地记录，避免反复出现 |

## 使用规范

1. `usingComponents` 写 `"ant-notice-bar": "antd-mini/es/NoticeBar/index"`，放在页面内容最上方，与筛选条同级。
2. 只有超过一行才开跑马灯：短文本强制滚动会看不清且更耗电。
3. 可关闭的公告要把关闭状态持久化（本地存储 + 版本号），否则每次进入都重新出现。
4. `onTap` 跳转的详情页要能被退回，不要用 `redirectTo` 替换掉首页。
5. 一个页面最多一条，多条公告请合并或做轮播，视觉噪音会掩盖内容。
6. 文案里的时间与数字动态渲染并定时刷新；跑马灯在页面隐藏时停止；深色背景下需指定背景与文字色并双端对比。

## 反例

```xml
<!-- 错误：支付失败这类必须处理的问题用公告条提示，用户滑走就看不到了 -->
<ant-notice-bar title="支付失败，请重新支付" />
```

```js
// 错误：关闭状态只存在内存，返回页面后又弹出来
onClose() { this.setData({ showNotice: false }); }
```

## 示例

```xml
<!-- pages/home/index.axml -->
<ant-notice-bar a:if="{{showNotice}}" title="{{noticeText}}" enableMarquee="{{true}}"
  onTap="onNoticeTap" onClose="onNoticeClose" />
```

```js
// pages/home/index.js：关闭状态持久化 + 文案动态渲染
const NOTICE_KEY = 'notice_home_v3';

Page({
  data: { showNotice: false, noticeText: '' },
  onLoad() {
    const closed = my.getStorageSync({ key: NOTICE_KEY }).data;
    this.setData({ showNotice: !closed, noticeText: '春季活动进行中：满 199 减 30，点击查看详情' });
  },
  onNoticeTap() { my.navigateTo({ url: '/pages/activity/index?id=spring' }); },
  onNoticeClose() {
    this.setData({ showNotice: false });
    my.setStorageSync({ key: NOTICE_KEY, data: true });
  },
});
```
