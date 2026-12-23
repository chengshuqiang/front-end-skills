---
name: ant-design-mini
title: Ant Design Mini
package: antd-mini
description: 使用 Ant Design Mini 开发支付宝/微信小程序界面：按需引入组件路径、custom-class 与 styleIsolation 样式覆盖、Form 校验、Dialog/Toast 命令式调用、主题变量、setData 性能与分包实践。当项目依赖 antd-mini 或在小程序中使用 antd 风格组件时使用。
tags: [mini-program, alipay, wechat, ui]
docs: https://mini.ant.design/
---

# Ant Design Mini 开发规范

## 使用方式（两种，按项目现状选一）

1. **npm 构建（推荐）**：`pnpm add antd-mini`，在页面/组件 JSON 中声明：

```json
{
  "usingComponents": {
    "ant-button": "antd-mini/es/Button/index",
    "ant-form": "antd-mini/es/Form/index",
    "ant-form-item": "antd-mini/es/Form/FormItem/index"
  }
}
```

2. **API 式调用**（JS 中用）：`import { Button } from 'antd-mini/es/Button'`，需要小程序构建工具支持 npm（支付宝小程序 IDE 的"npm 构建"、微信的"构建 npm"）。

> `antd-mini` 的支付宝原生样式与微信端存在差异，跨端项目要分别回归视觉。

## 核心约定

1. **按组件路径引入**（`antd-mini/es/Xxx/index`），不要整包引入，否则分包体积与首屏时间明显变差。
2. **样式覆盖**：通过 `custom-class` / `className` 传入外部类，配合 `styleIsolation: 'apply-shared'`；禁止修改 node_modules 内组件样式。
3. **主题变量**：小程序 CSS 变量支持有限，优先用 `custom-class` 或组件 `style` 属性覆盖，复杂主题用 `ConfigProvider`（若版本支持）。
4. **表单**：`ant-form` + `ant-form-item` 的 `rules` 校验；提交前 `form.submit()` 并在 `onFinish`/`onFinishFailed` 中处理结果。
5. **弹层 API**：`Dialog.confirm` / `Toast.show` 是命令式调用，注意页面卸载后不要继续 show。
6. **setData 性能**：只 setData 变化字段（`this.setData({'list[3].status': 'paid'})`），不要整表刷新；长列表用 `recycle-view` 或分页加载。

## 典型示例

```xml
<ant-form form="{{form}}" rules="{{rules}}" onFinish="onSubmit">
  <ant-form-item name="name" label="姓名" required>
    <ant-input placeholder="请输入" value="{{name}}" onChange="onNameChange" />
  </ant-form-item>
  <ant-button type="primary" htmlType="submit">提交</ant-button>
</ant-form>
```

```js
Page({
  data: {
    name: '',
    form: 'form',
    rules: [{ required: true, message: '请输入姓名' }],
  },
  onNameChange(value) {
    this.setData({ name: value });           // 只更新字段，避免整对象 setData
  },
  onSubmit() {
    my.request({ url: '/api/user', method: 'POST', data: { name: this.data.name } });
  },
});
```

## 易错点

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 组件不渲染 | `usingComponents` 路径写成包名 | 指向 `antd-mini/es/Xxx/index` |
| 样式覆盖无效 | 小程序样式隔离 | 用 `custom-class` + `styleIsolation` |
| 打包体积暴涨 | 整包导入 | 按组件路径引入 + 分包 |
| 表单校验不触发 | 未绑定 `form` 标识 | `form` 属性与规则数组对应 |
| 列表卡顿 | 全量 setData | 局部路径 setData / recycle-view |

## 自检清单

- [ ] 组件按需引入且路径正确
- [ ] 未修改 node_modules 样式，覆盖走 custom-class
- [ ] 表单有 rules 并在 onFinish 提交
- [ ] setData 粒度最小化
- [ ] 已分别在目标小程序端回归
