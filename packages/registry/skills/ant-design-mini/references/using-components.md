---
skill: ant-design-mini
title: usingComponents
category: 引入方式
names: [usingComponents]
summary: 页面 json 声明组件标签与 es 路径，标签名加前缀且禁止全量声明进 app.json
---

# `usingComponents`

> Ant Design Mini（ant-design-mini）· 分类：引入方式
> 返回目录：[index.md](../index.md)

## 用途

在小程序页面/组件的 json 里把自定义标签名映射到 `antd-mini` 的组件路径。它是组件能否渲染的唯一开关：路径写错、标签名重复、构建未执行，都会表现为"组件不渲染"。

## 何时使用 / 何时不用

**用**
- 每个使用 `antd-mini` 组件的页面/组件 json 中逐个声明所需标签。
- 分包页面中使用组件时，在该分包页面的 json 里声明。
- 自定义标签名需要统一前缀规范时。

**不用**
- 想一次性声明所有组件到 `app.json`：会把全部组件打进主包，禁止。
- 路径写包名或目录（`antd-mini`、`antd-mini/es`）：无法解析。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| 标签名 | 如 `ant-button` | 小写短横线，全局唯一 |
| 路径 | `antd-mini/es/Button/index` | 必须写到 `index` |
| `styleIsolation` | 与组件声明同级的 json 字段 | 覆盖样式时设 `'apply-shared'` |
| 声明位置 | 页面 json / 组件 json / 分包页面 json | 不建议写进 `app.json` |

## 使用规范

1. 路径统一写 `antd-mini/es/Xxx/index`，注意子组件层级（`List/ListItem`、`Form/FormItem`），漏写 `/index` 或层级错误都会解析失败。
2. 标签名统一加 `ant-` 前缀并与组件同名映射，便于全局搜索替换，避免 `mybtn`、`button2` 这类随意命名。
3. 只声明本页真正用到的组件：声明即打包，多余声明会增大该页面所在包的体积。
4. 子组件必须一起声明（`List` 要配 `ListItem`），只声明父组件会导致子标签不渲染。
5. 覆盖样式时同页 json 必须加 `"styleIsolation": "apply-shared"`，否则 `custom-class` 不生效。
6. 禁止全量声明进 `app.json`；声明前先完成 npm 构建，否则整页白屏；标签名统一小写短横线可规避两端大小写差异。

## 反例

```json
// 错误：路径写成目录或包名，组件不渲染
{ "usingComponents": { "ant-button": "antd-mini/es/Button", "ant-list": "antd-mini" } }
```

```json
// 错误：只声明 List 没声明 ListItem，列表行不渲染
{ "usingComponents": { "ant-list": "antd-mini/es/List/index" } }
```

## 示例

```json
// pages/order/index.json：按需声明 + 开样式共享
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-form": "antd-mini/es/Form/index",
    "ant-form-item": "antd-mini/es/Form/FormItem/index",
    "ant-input": "antd-mini/es/Input/index",
    "ant-button": "antd-mini/es/Button/index",
    "ant-list": "antd-mini/es/List/index",
    "ant-list-item": "antd-mini/es/List/ListItem/index"
  }
}
```

```xml
<!-- pages/order/index.axml：标签名与声明一致 -->
<ant-form form="{{form}}" rules="{{rules}}" onFinish="onFinish">
  <ant-form-item name="receiver" label="收货人" required>
    <ant-input placeholder="请输入收货人姓名" />
  </ant-form-item>
  <ant-button type="primary" size="large" htmlType="submit" custom-class="order-submit">提交</ant-button>
</ant-form>
<ant-list><ant-list-item a:for="{{list}}" a:key="id" title="{{item.title}}" arrow /></ant-list>
```
