---
skill: ant-design-mini
title: ProgressBar
category: 数据展示
names: [ProgressBar]
summary: 线性进度条，百分比受控展示上传与额度进度，禁止用假动画卡在 99%
---

# `ProgressBar`

> Ant Design Mini（ant-design-mini）· 分类：数据展示
> 返回目录：[index.md](../index.md)

## 用途

用横向进度条展示完成比例：文件上传、资料完善度、额度使用率。百分比由业务状态驱动，用户据此判断"还要等多久"或"还能用多少"。

## 何时使用 / 何时不用

**用**
- 上传/下载进度的百分比展示。
- 资料完善度、任务完成度（"已完成 60%"）。
- 额度、配额已用比例展示。

**不用**
- 未知时长的加载等待：改用 `Loading`，进度条不能撒谎。
- 步骤流程进度：改用 `Steps`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `percent` | 进度百分比 0~100 | 超出范围需先夹紧 |
| `strokeWidth` | 进度条高度 | 属性名以安装版本为准 |
| `strokeColor` | 进度色 | 主题色统一走 `custom-class` |
| 默认插槽 | 自定义文案 | 数值文案由业务渲染 |

## 使用规范

1. `usingComponents` 写 `"ant-progress-bar": "antd-mini/es/ProgressBar/index"`，与上传/额度组件同页声明。
2. `percent` 必须夹紧在 0~100：上传回调偶发给出 100.3 或负值，直接传入会溢出容器。
3. 禁止用定时器做"假进度"卡在 99%：用户会以为卡死，未知进度请用 `Loading`。
4. 进度频繁变化要节流（如每 200ms 或每 5% 更新一次），避免长页面高频重渲染。
5. 百分比文案保留整数，`33.333%` 抖动明显且无意义。
6. 额度类要标注分子分母（"已用 3,000 / 10,000"）；达到 100% 切换完成态；两端动画与圆角不同，横向铺满需确认无 1px 缝隙。

## 反例

```js
// 错误：定时器把进度推到 99% 就停住，用户以为上传卡死
this.timer = setInterval(() => this.setData({ percent: Math.min(this.data.percent + 5, 99) }), 200);
```

```js
// 错误：每次进度回调都 setData，上传一秒内触发几十次渲染
onProgress(e) { this.setData({ percent: e.progress }); }
```

## 示例

```xml
<!-- pages/upload/index.axml -->
<view class="row">
  <text class="label">上传进度</text>
  <ant-progress-bar percent="{{percent}}" custom-class="bar" />
  <text class="value">{{percent}}%</text>
</view>
<view a:if="{{percent === 100}}" class="done">上传完成</view>
```

```js
// pages/upload/index.js：真实进度 + 节流 + 夹紧
Page({
  data: { percent: 0 },
  onLoad() { this.lastTick = 0; },
  onProgress(e) {
    const now = Date.now();
    // 节流：每 200ms 或进度跨 5% 才更新
    if (now - this.lastTick < 200 && e.progress - this.data.percent < 5) return;
    this.lastTick = now;
    this.setData({ percent: Math.min(Math.max(Math.floor(e.progress), 0), 100) });
  },
});
```
