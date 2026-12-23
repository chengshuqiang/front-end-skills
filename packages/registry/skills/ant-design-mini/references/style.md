---
skill: ant-design-mini
title: style
category: 样式覆盖
names: [style]
summary: 用组件 style 或版本支持的 CSS 变量做点状主题微调，不支持时不要硬写变量
---

# `style`

> Ant Design Mini（ant-design-mini）· 分类：样式覆盖
> 返回目录：[index.md](../index.md)

## 用途

对单个组件做最小粒度的样式微调：一次性宽度、间距、颜色。相比 `custom-class` + `styleIsolation`，它不依赖隔离配置，适合"临时/点状"调整；主题级的统一调整则优先走版本支持的主题变量。

## 何时使用 / 何时不用

**用**
- 单处微调（这个按钮宽度 100%、这个卡片加 12rpx 上边距）。
- 数值需要由 `data` 动态计算（如进度条宽度、动态主题色）。
- 快速验证样式效果，之后再收敛成类名。

**不用**
- 多处复用的样式：改用 `custom-class` + 页面样式文件，便于统一维护。
- 需要媒体查询/伪类/动画：内联样式写不了这些，必须用类名。
- 版本不支持 CSS 变量时硬写 `--ant-color-primary`：不生效且极难排查。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `style` | 内联样式字符串 | 只放少量声明，不支持伪类与媒体查询 |
| CSS 变量 | 如主色/圆角变量 | 支持度以安装版本为准，先验证再推广 |
| `custom-class` | 业务类名 | 长期方案，与 `style` 可并存 |

## 使用规范

1. 内联 `style` 只放动态值（来自 `data`）或一次性微调，静态样式一律进页面样式文件。
2. 使用 CSS 变量前先确认安装版本支持：可在页面上写一条测试声明观察是否生效，不要凭文档记忆。
3. 内联样式优先级高于类名，会盖掉 `custom-class` 里的同名属性，排查"覆盖无效"时先看是否有内联样式。
4. 动态拼接 `style` 时要防注入与拼错：数值统一 `Number()` 后加单位，字符串直接拼会有 XSS/语法风险。
5. 主题色不要在每个组件上重复写内联色值，集中成 `data` 里的主题对象，便于换肤。
6. 动画与交互态（按压、禁用）不要用内联实现，改用类名，避免每帧重建样式字符串。
7. 两端对 CSS 变量的支持范围不同，主题变量方案必须双端实测后再推广到全站。

## 反例

```xml
<!-- 错误：用内联样式拼业务色值，主题调整时要改几十处 -->
<ant-button style="background: #1677ff; color: #fff;">提交</ant-button>
```

```xml
<!-- 错误：版本不支持该 CSS 变量，写了也不生效，排查成本极高 -->
<ant-button style="--ant-color-primary: #1677ff;">提交</ant-button>
```

## 示例

```xml
<!-- pages/progress/index.axml：内联只承载动态数值 -->
<ant-progress-bar percent="{{percent}}" style="height: {{barHeight}}rpx;" custom-class="bar" />
<ant-button type="primary" style="width: {{btnWidth}}%;">下一步</ant-button>
```

```js
// pages/progress/index.js：数值统一转数字后再拼接
Page({
  data: { percent: 0, barHeight: 12, btnWidth: 100 },
  onLoad() {
    const height = Number(this.data.barHeight) || 12;
    this.setData({ barHeight: height });
  },
  onPercentChange(value) {
    const percent = Math.min(Math.max(Number(value) || 0, 0), 100);
    this.setData({ percent });
  },
});
```
