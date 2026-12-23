---
skill: ant-design-mini
title: 具体实例方法
category: Form 实例方法与校验
names: [具体实例方法]
summary: 表单实例方法清单（submit/reset/取值/设值/规则/校验状态）随版本略有差异，使用前按安装版本核对，禁止凭记忆调用
---

# `具体实例方法`

> Ant Design Mini（ant-design-mini）· 分类：Form 实例方法与校验
> 返回目录：[index.md](../index.md)

## 用途

指 `Form` 通过组件 `ref` 对外暴露的实例方法集合：提交、重置、取值、设值、重设初始值、更新规则、读取校验状态、值变化回调。不同 `antd-mini` 版本提供的方法名与签名略有差异，这份文档规定"如何安全使用实例方法"，而不是逐条罗列全部方法。

## 何时使用 / 何时不用

**用**
- 需要在不点提交按钮时触发表单行为（键盘确认、自定义操作栏）。
- 需要在弹层关闭后重置、或在跨组件场景里读取表单值。
- 需要运行时换规则（业务类型变化）。
- 升级依赖后需要确认方法是否仍然可用。

**不用**
- 能用声明式属性解决时（`rules`、`initialValues`、`form-type="submit"`），不要绕到实例方法。
- 想用实例方法直接改业务 `data`：值仍在表单内部，两边状态会不同步。
- 没有把握方法名存在时：先用声明式方案，不要赌 API。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `submit()` | 触发校验并提交，返回 Promise | 校验失败抛错，调用前做防重 |
| `reset()` | 重置字段与校验状态 | 回到 `initialValues` 或 `setInitialValues` 设的值 |
| `getFieldValue` / `getFieldsValue` | 取单字段 / 全表值 | 只取值不会触发校验 |
| `setFieldValue` / `setFieldsValue` | 写单字段 / 批量写值 | 写入后展示字段要同源读取 |
| `setInitialValues` | 重设初始值 | 影响后续 `reset()` 的结果 |
| `updateRules` | 运行时更新校验规则 | 参数结构以安装版本为准 |
| `getFieldValidatorStatus` | 读取字段校验状态 | 用于自定义错误展示 |
| `onValueChange` / `onValuesChange` | 值变化回调（命名以安装版本为准） | 用于字段联动，不要在里面发请求 |

## 使用规范

1. 使用任何实例方法前，先查安装版本的官方文档或 `node_modules` 内的类型/源码，确认方法名与参数。
2. 实例只从组件 `ref` 来（`this.formRef` / `this.$refs`）；`Form` 没有标识字符串属性，不要试图用标识定位实例。
3. 调用点统一做能力判断：`if (this.formRef && typeof this.formRef.submit === 'function')`，方法缺失时降级为表单内 `form-type="submit"` 的按钮。
4. 不要凭记忆调用文档里不存在的方法：调用不存在的函数会直接抛错，白屏或流程中断。
5. 升级 `antd-mini` 后必须回归实例方法相关交互（弹层重置、键盘提交），方法签名变化通常不报编译错误。
6. 实例引用只在页面/组件内有效，不要把 `formRef` 存到全局或跨页传递；页面 `onUnload` 后不再调用任何实例方法。
7. 用实例方法改值后要同步页面 `data` 里的展示字段，避免"表单里改了、页面上没变"；微信端为 beta，实例行为需双端回归。

## 反例

```js
// 错误：凭记忆调用未确认存在的方法，运行时直接抛错
this.formRef.setFieldsValues({ nickname: '张三' });
```

```js
// 错误：不判断实例是否存在，弹层未渲染时调用报错
onSubmit() { this.formRef.reset(); }
```

## 示例

```js
// pages/form-demo/index.js：能力判断 + 降级 + 版本核对
Page({
  data: {
    initialValues: { nickname: '' },
    rules: { nickname: [{ required: true, message: '请输入昵称' }] },
  },

  // 统一封装，方法缺失时提示降级方案
  safeInvoke(method, ...args) {
    const inst = this.formRef;
    if (!inst || typeof inst[method] !== 'function') {
      console.warn(`[antd-mini] 当前版本未提供该实例方法：${method}，请改用声明式写法`);
      return false;
    }
    inst[method](...args);
    return true;
  },

  onSubmit() {
    // 优先声明式：表单内 form-type="submit"；此处为键盘确认等自定义入口
    this.safeInvoke('submit');
  },

  onClose() {
    this.safeInvoke('reset');
  },
});
```
