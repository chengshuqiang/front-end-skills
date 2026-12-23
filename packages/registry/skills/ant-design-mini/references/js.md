---
skill: ant-design-mini
title: JS 按路径导入
category: 引入方式
names: [JS 按路径导入]
summary: 按 antd-mini/es 路径导入的只有工具与混入（如 createForm），组件本身靠 usingComponents 声明，禁止整包引入
---

# `JS 按路径导入`

> Ant Design Mini（ant-design-mini）· 分类：引入方式
> 返回目录：[index.md](../index.md)

## 用途

需要在小程序 JS 逻辑里复用的只有**工具函数与混入**：格式化、单位换算、表单实例混入（如 `createForm`）。业务组件（`Button`、`Toast`、`Dialog` 等）不是 JS 模块，它们在模板里通过 `usingComponents` 声明、靠属性与受控 `visible` 驱动，因此不需要也不应该 `import { Button } from 'antd-mini/es/Button'`。

## 何时使用 / 何时不用

**用**
- 需要在自定义组件里复用 `Form` 的实例能力：`import { createForm } from 'antd-mini/es/Form/form'`。
- 需要在多处复用同一份工具逻辑，且该逻辑本身以路径形式从 `antd-mini/es/...` 导出。
- 需要在工具文件里读取组件常量（导出名以安装版本源码为准）。

**不用**
- 想在 JS 里调起弹层或提示：`Toast`、`Dialog` 都是受控组件，没有命令式方法，改用模板 + `visible` 或原生 `my.showToast` / `my.confirm`。
- 只在模板里用组件：只写 `usingComponents` 即可，不需要 JS 导入。
- 想导入整包统一入口（`antd-mini`）：禁止，会把所有组件打进主包。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `import { createForm } from 'antd-mini/es/Form/form'` | 表单实例混入，用于自定义组件里持有 Form 实例 | 仅在需要自建表单容器时用 |
| `antd-mini/es/组件名/index` | 组件路径，只出现在 `usingComponents` | 不写进 JS import |
| 其他 es 子路径导出 | 工具/常量，导出名以安装版本源码为准 | 升级后先确认路径是否仍在 |
| `antd-mini`（包根） | 整包入口 | 禁止，显著增大包体积 |

## 使用规范

1. 组件用 `usingComponents`（`antd-mini/es/Xxx/index`），JS import 只保留工具与混入，两类路径不要混写、也不要把组件写进 import。
2. 禁止 `import { Button } from 'antd-mini'` 整包引入：会把所有组件打进主包，首屏明显变慢。
3. 不要从 `lib` 目录导入：构建产物路径不稳定，升级后可能变动。
4. 导入后先确认导出名：`es` 目录下的导出形式随版本变化，以安装版本源码为准，不凭记忆写。
5. 只在真正使用该能力的页面/工具文件里导入，避免公共文件导入后被所有页面连带引入。
6. 微信端 `antd-mini` 为 beta，`es` 路径可解析但部分导出未对齐，跨端项目要在两端分别构建并回归；升级后若构建报错，优先检查导入路径是否仍存在。

## 反例

```js
// 错误：整包引入，所有组件进入主包
import { Button } from 'antd-mini';
```

```js
// 错误：从 lib 目录导入，升级后路径可能不存在
import { createForm } from 'antd-mini/lib/Form/form';
```

## 示例

```js
// components/address-form/index.js：自定义组件里用 createForm 混入拿表单实例
import { createForm } from 'antd-mini/es/Form/form';

Component({
  mixins: [createForm()],          // 混入签名与实例挂载方式以安装版本为准

  data: {
    rules: {
      receiver: [{ required: true, message: '请输入收货人姓名' }],
    },
  },

  methods: {
    async onSubmit() {
      try {
        const values = await this.formRef.submit();
        await my.request({ url: '/api/address', method: 'POST', data: values });
        my.showToast({ content: '已保存', duration: 2000 });
      } catch (err) {
        // 校验失败的错误已展示在对应 FormItem 下方
        my.showToast({ content: '保存失败，请检查后重试', duration: 2000 });
      }
    },
  },
});
```

```xml
<!-- components/address-form/index.axml：组件声明走 usingComponents，不在 JS 里 import -->
<ant-form rules="{{rules}}" ref="formRef">
  <ant-form-item name="receiver" label="收货人" required message="请输入收货人姓名">
    <ant-input placeholder="请输入收货人姓名" />
  </ant-form-item>
  <ant-button type="primary" inline="{{false}}" onTap="onSubmit">保存</ant-button>
</ant-form>
```

```json
// components/address-form/index.json
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-form": "antd-mini/es/Form/index",
    "ant-form-item": "antd-mini/es/Form/FormItem/index",
    "ant-input": "antd-mini/es/Input/index",
    "ant-button": "antd-mini/es/Button/index"
  }
}
```
