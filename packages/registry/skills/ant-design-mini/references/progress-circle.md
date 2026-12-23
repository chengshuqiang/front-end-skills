---
skill: ant-design-mini
title: ProgressCircle
category: 数据展示
names: [ProgressCircle]
summary: 环形进度组件，展示单一完成度指标，小尺寸不放长文案且列表内慎用
---

# `ProgressCircle`

> Ant Design Mini（ant-design-mini）· 分类：数据展示
> 返回目录：[index.md](../index.md)

## 用途

用圆环展示单一完成度指标：资料完善度、目标达成率、信用分维度。圆环中心可放百分比或简短结论，视觉焦点集中、占用空间比如地图表小。

## 何时使用 / 何时不用

**用**
- 单个百分比指标的强调展示（"资料完成 80%"）。
- 需要同时展示结论文案（"良好""优秀"）的指标卡。
- 目标类页面（步数、打卡、学习进度）的核心指标。

**不用**
- 多个指标横向对比：改用 `ProgressBar` 列表。
- 列表每一行都放进度环：渲染成本高，改用细进度条。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `percent` | 进度百分比 0~100 | 需先夹紧并取整 |
| `size` | 圆环尺寸 | 小尺寸时不放长文案 |
| `strokeWidth` | 圆环线宽 | 线宽过大在小尺寸下会糊成一圈 |
| 默认插槽 | 中心文案 | 文字超过 4 字需缩小字号 |

## 使用规范

1. `usingComponents` 写 `"ant-progress-circle": "antd-mini/es/ProgressCircle/index"`，与所在卡片一起声明。
2. `percent` 夹紧 0~100 并取整，小数百分比在圆环上无法感知，只会让数字抖动。
3. 小尺寸（如 120rpx 以下）只放百分比，不要放"已完成/待完成"这类长文案，会溢出圆环。
4. 列表行内禁止使用进度环：每行一个环形绘制成本高，长列表明显掉帧。
5. 圆环颜色与语义固定（绿色=完成、橙色=进行中），全站一致。
6. 指标先用 `Number()` 归一化，`null` 会渲染成空环被误认为 0%；100% 时切换完成态；两端抗锯齿不同，小尺寸可适当加线宽。

## 反例

```xml
<!-- 错误：列表每行放一个进度环，50 条数据滚动明显掉帧 -->
<view a:for="{{list}}" a:key="id"><ant-progress-circle percent="{{item.rate}}" /></view>
```

```xml
<!-- 错误：小尺寸圆环里放长文案，文字溢出圆环边界 -->
<ant-progress-circle percent="{{80}}" size="{{120}}">资料已完善 80%</ant-progress-circle>
```

## 示例

```xml
<!-- pages/mine/index.axml -->
<ant-card title="资料完善度">
  <view class="circle-wrap">
    <ant-progress-circle percent="{{percent}}" size="{{160}}" strokeWidth="{{8}}">
      <text class="num">{{percent}}%</text>
    </ant-progress-circle>
    <view class="tips">
      <text>{{tips}}</text>
      <ant-button type="primary" size="small" onTap="onComplete">去完善</ant-button>
    </view>
  </view>
</ant-card>
```

```js
// pages/mine/index.js：归一化百分比并给出完成态文案
Page({
  data: { percent: 0, tips: '' },
  async onLoad() {
    const res = await my.request({ url: '/api/user/profile' });
    const raw = Number(res.data.completion);
    const percent = Number.isFinite(raw) ? Math.min(Math.max(Math.round(raw), 0), 100) : 0;
    this.setData({ percent, tips: percent >= 100 ? '资料已完善，可享受全部权益' : '完善资料可提升额度' });
  },
  onComplete() { my.navigateTo({ url: '/pages/profile/edit/index' }); },
});
```
