---
skill: ant-design-mini
title: ConfigProvider
category: 通用
names: [ConfigProvider]
summary: 统一主题变量与语言文案的包裹组件，能力有限需按安装版本核对
---

# `ConfigProvider`

> Ant Design Mini（ant-design-mini）· 分类：通用
> 返回目录：[index.md](../index.md)

## 用途

用于在页面或局部子树外层统一注入主题变量、语言文案等全局配置，避免每个组件单独传色值与文案。小程序端没有完整的 CSS 变量运行时，其覆盖范围有限，通常只对部分组件生效。

## 何时使用 / 何时不用

**用**
- 同一页面内多处组件需要统一主色、圆角等主题变量。
- 需要统一日期选择、分页等内置文案的语言时。
- 主题需要按租户/品牌动态切换，且不想逐个组件传参。

**不用**
- 只改单个组件的颜色或尺寸：改用该组件的 `custom-class` + `style`。
- 安装版本不支持所需配置项：改为样式覆盖，不要自己再包一层"主题 HOC"。
- 想把设计稿整套 token 映射进来：小程序端成本高，按需只取主色与圆角。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `theme` | 主题变量对象（主色、圆角等） | 支持字段随版本变化，以安装版本为准 |
| `locale` | 语言文案包 | 仅部分组件消费该配置 |
| `children` | 默认插槽，被包裹的组件树 | 只作用于插槽内部节点 |
| `custom-class` | 业务类名 | 需配合 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-config-provider": "antd-mini/es/ConfigProvider/index"`，不要用包名直接引用。
2. 使用前先核对安装版本是否导出该组件及其 `theme` 字段；字段不支持时静默不生效，容易被误判为"样式覆盖失败"。
3. `ConfigProvider` 只包住需要统一主题的子树，不要包整个 `app.axml`：小程序没有全局组件树，跨页配置不生效。
4. 主题变量与 `custom-class` 同时存在时，优先级按版本实现不同，两端表现可能不一致，必须双端回归。
5. 语言文案只影响组件内置文案（如"确定""取消"），业务文案仍需自己维护 i18n 表。
6. 不要把主题配置写进 `data` 后频繁整体 `setData`，配置对象在页面 `onLoad` 里算好一次即可。

## 反例

```xml
<!-- 错误：包在 app.axml 里指望全站生效，实际只在当前组件树内有效 -->
<ant-config-provider theme="{{theme}}"><slot /></ant-config-provider>
```

```js
// 错误：凭记忆传了安装版本并不支持的字段，静默不生效
this.setData({ theme: { '--ant-color-primary': '#1677ff', compact: true } });
```

## 示例

```xml
<!-- pages/settings/index.axml：仅包裹需要统一主题的区域 -->
<ant-config-provider theme="{{theme}}">
  <ant-button type="primary">保存</ant-button>
  <ant-switch checked="{{enabled}}" onChange="onSwitchChange" />
</ant-config-provider>
```

```js
// pages/settings/index.js
Page({
  data: {
    // 只取设计稿主色与圆角，字段名以安装版本为准
    theme: { primaryColor: '#1677ff', borderRadius: '8px' },
    enabled: false,
  },
  onSwitchChange(checked) {
    this.setData({ enabled: checked });
  },
});
```
