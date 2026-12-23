---
skill: ant-design-mini
title: custom-class
category: 样式覆盖
names: [custom-class, className]
summary: 用组件属性传业务类名覆盖样式，配合 styleIsolation 生效，禁止改 node_modules
---

# `custom-class` / `className`

> Ant Design Mini（ant-design-mini）· 分类：样式覆盖
> 返回目录：[index.md](../index.md)

## 用途

覆盖组件自带的圆角、宽度、颜色等样式而不侵入组件源码：把业务类名通过 `custom-class`（部分版本为 `className`）传给组件，样式写在页面/组件自己的 `.acss`/`.wxss` 里，升级依赖不会丢。

## 何时使用 / 何时不用

**用**
- 调整组件的外边距、宽度、圆角、主色，与设计稿对齐。
- 同一组件在不同页面需要不同尺寸/风格。
- 需要给组件补一层次要的装饰（边框、背景）。

**不用**
- 改组件内部结构（增删节点、改布局）：改结构用插槽，不要靠 CSS 硬压。
- 主题级统一调整：优先用 `ConfigProvider` 或主题变量（若版本支持）。
- 只想改文案：那是属性/插槽的事，不是样式。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `custom-class` | 业务类名字符串 | 只作用于组件根节点 |
| `className` | 部分版本使用的同义属性 | 以安装版本为准，二选一 |
| `styleIsolation` | 页面/组件 json 配置 | 需为 `'apply-shared'` 才能生效 |
| `style` | 内联样式 | 适合一次性微调，不用于长期覆盖 |

## 使用规范

1. `custom-class` 必须搭配页面 json 的 `"styleIsolation": "apply-shared"`，否则类名传了也不生效——这是最常见的"覆盖无效"原因。
2. 禁止修改 `node_modules/antd-mini` 内的样式文件：本地生效、升级即失效，且团队其他人无法复现。
3. 禁止用标签选择器（如 `.ant-button` 内部子节点类）改结构，组件内部类名不承诺稳定。
4. 类名统一加业务前缀（`order-`、`cart-`）避免与全局样式冲突，也便于全局搜索定位。
5. 覆盖只写必要的属性，不要整块重写（如把 `padding`、`border` 全重置），升级后容易出现错位。
6. 少用 `!important`：一旦使用说明优先级设计有问题，应改选择器层级或类名命名。
7. 两端对 `custom-class` 挂载的节点位置可能不同，`border-radius`、`overflow` 类覆盖需双端确认。
8. 组件同时支持 `custom-class` 与 `className` 时只用一个，混用会互相覆盖、行为不可预期。

## 反例

```css
/* 错误：直接改组件内部类名，升级后类名变化或被打包覆盖 */
.ant-button__content { font-size: 32rpx !important; }
```

```json
// 错误：页面没开 apply-shared，custom-class 传了但样式不生效
{ "usingComponents": { "ant-button": "antd-mini/es/Button/index" } }
```

## 示例

```xml
<!-- pages/order/index.axml -->
<ant-button type="primary" inline="{{false}}" custom-class="order-submit"
  loading="{{submitting}}" onTap="onSubmit">提交订单</ant-button>
```

```json
// pages/order/index.json：必须开 apply-shared
{
  "styleIsolation": "apply-shared",
  "usingComponents": { "ant-button": "antd-mini/es/Button/index" }
}
```

```css
/* pages/order/index.acss：只覆盖必要属性，加业务前缀 */
.order-submit {
  width: 686rpx;
  margin: 24rpx auto 0;
  border-radius: 44rpx;
}
```
