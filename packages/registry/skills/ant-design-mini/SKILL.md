---
name: ant-design-mini
title: Ant Design Mini
package: antd-mini
version: 3.x
description: Ant Design Mini 小程序开发规范：Button/Form/Input/Picker/Popup/Dialog/Toast/List/Card/Tabs/TabBar/Steps/Filter/ImageUploader 等组件的选型与写法约束、usingComponents 声明与 antd-mini/es 按需路径、Form 的 rules 与组件 ref 实例方法、Toast 与 Dialog 的 visible 受控用法、custom-class 与 styleIsolation 样式覆盖、setData 局部更新与分包体积控制、支付宝与微信端差异回归。当项目依赖 antd-mini 或在支付宝/微信小程序中使用 antd 风格组件时使用。
tags: [mini-program, alipay, wechat, ui, components]
docs: https://mini.ant.design/components/button
---


# Ant Design Mini 开发规范

本文规定每个组件"什么时候用、怎么声明、怎么传值、什么不能写"。小程序端组件属性名偶有版本差异，不确定处按"以安装版本为准"核对官方文档。

## 适用场景

- 支付宝小程序或微信小程序中通过 npm 引入 `antd-mini`，需要声明组件与写页面模板。
- 需要搭标准业务页：Form 表单校验、Picker 选择、Popup/Dialog 弹层、List 列表。
- 需要覆盖组件样式但不污染 node_modules。
- 需要控制分包体积、首屏渲染时间与 `setData` 数据量。
- 需要排查组件不渲染、样式覆盖无效、校验不触发、列表卡顿等小程序特有问题。

## 使用流程

1. 先确认项目安装的 antd-mini 版本与目标端（支付宝 / 微信 beta），不同版本属性名有差异。
2. 在本 skill 的 [index.md](index.md) 按业务意图锁定条目，再打开对应的 `references/<file>.md`，不要一次性读全部。
3. 按该条目的"关键 API / 使用规范"写代码；属性名、事件名以安装版本的官方文档为准，不凭记忆补参数。
4. 完成后逐条对照本文件"自检清单"，并在目标端真机/开发者工具回归。

## 通用规范

1. **组件走 `usingComponents`，JS 只按路径导入工具**：模板里声明 `"ant-button": "antd-mini/es/Button/index"`；JS 里按路径导入的只有工具与混入（如 `import { createForm } from 'antd-mini/es/Form/form'`）。`Toast`、`Dialog` 都是受控组件，不提供「组件名 + 方法名」的命令式调用，不要按路径 `import { Toast }` 后当对象用，也不要整包 `import { Button } from 'antd-mini'`。
2. **先构建 npm 再运行**：支付宝需在 IDE 执行「npm 构建」，微信需勾选「使用 npm 模块」并构建 npm；未构建时组件路径解析失败、页面白屏。
3. **数据流单向**：所有受控组件的 `value` / `checked` 由 `data` 提供，回调里只 `setData` 新值，不在回调里改 DOM 或缓存引用。
4. **setData 最小化**：只更新变化字段，列表项用路径写法 `this.setData({ 'list[3].status': 'paid' })`，禁止整表回写导致长列表重排。
5. **表单走 `rules` + `initialValues`**：校验规则声明在 `Form` 的 `rules` 上；提交入口二选一——表单内 `form-type="submit"` 的 `ant-button`，或组件 `ref` 上的实例方法 `submit()`（返回 Promise，校验失败抛错）。两者不要并存，并存会触发两次校验与提交。
6. **弹层一律受控**：`Toast`、`Dialog`、`Popup` 都是受控组件，用 `visible` 绑定 `data`，在 `onClose` 里置 `false`。轻提示也可直接用支付宝原生 `my.showToast({ content, duration })`，确认可用 `my.confirm({ title, content, success })`。
7. **样式只通过 `custom-class` 覆盖**：配合 `styleIsolation: 'apply-shared'`；禁止修改 node_modules 内组件样式（升级即失效），禁止用 `!important` 大面积压制。
8. **长列表分页或回收**：超过 100 条用分页增量加载或 `recycle-view` 回收组件，禁止一次渲染上千节点。
9. **页面卸载前关掉弹层**：`onUnload` 里把 `visible` 置 `false`，并清理定时器与请求回调，避免异步回来后还去 `setData`。
10. **跨端双回归**：微信端的 `antd-mini` 支持为 beta，事件写法为 `bindtap` / `catchtap`，支付宝为 `onTap` / `catchTap`；同一套代码两端渲染细节不同，两端都要回归视觉与交互。
11. **字号与安全区**：单位用 `rpx`（微信）或 `px`+750 设计稿换算，底部固定栏预留安全区（`SafeArea` 组件或 `env(safe-area-inset-bottom)`，以目标端支持为准）。

## 组件 / API 目录

共 72 个条目，已拆分为 `references/` 下的单文件：**先读 [index.md](index.md) 选型，再按需打开对应文件**，不要一次性读取全部。

| 分类 | 条目数 |
| --- | --- |
| 引入方式 | 3 |
| 通用 | 9 |
| 布局 | 9 |
| 数据录入 | 17 |
| 数据展示 | 12 |
| 反馈 | 9 |
| Form 实例方法与校验 | 6 |
| 样式覆盖 | 3 |
| 性能与分包 | 4 |

完整清单与文件映射见 [index.md](index.md)。

## 代码模板

```xml
<!-- pages/order/index.axml：表单用 ref 取实例，弹层用 visible 受控 -->
<ant-form rules="{{rules}}" initialValues="{{initialValues}}" ref="formRef">
  <ant-form-item name="receiver" label="收货人" required message="请输入收货人姓名">
    <ant-input placeholder="请输入收货人姓名" />
  </ant-form-item>
  <ant-button type="primary" inline="{{false}}" loading="{{submitting}}" onTap="onSubmit">保存</ant-button>
</ant-form>

<ant-dialog visible="{{deleteVisible}}" title="删除确认" content="删除后不可恢复"
  footer="{{deleteFooter}}" onButtonTap="onDeleteButtonTap" onClose="onDeleteClose" />

<ant-list>
  <ant-list-item a:for="{{list}}" a:key="id" title="{{item.title}}">
    <text slot="extra" data-index="{{index}}" onTap="onDeleteTap">删除</text>
  </ant-list-item>
</ant-list>
```

```js
// pages/order/index.js —— 表单实例提交 + 受控弹层 + 局部 setData
Page({
  data: {
    submitting: false,
    deleteVisible: false,
    deleteIndex: -1,
    initialValues: { receiver: '' },          // 初始值交给表单，页面不再维护一份副本
    rules: { receiver: [{ required: true, message: '请输入收货人姓名' }] },
    // footer.buttons 的可用字段（layout、按钮样式等）以安装版本为准
    deleteFooter: {
      buttons: [{ text: '再想想', type: 'default' }, { text: '删除', type: 'primary' }],
    },
    list: [],
  },

  // 提交入口：实例 submit()，返回 Promise，校验失败抛错
  async onSubmit() {
    if (this.data.submitting) return;
    this.setData({ submitting: true });
    try {
      const values = await this.formRef.submit();
      await my.request({ url: '/api/order', method: 'POST', data: values });
      my.showToast({ content: '已提交', duration: 2000 });
      this.setData({ list: [...this.data.list] });
    } catch (err) {
      // 校验失败的错误已展示在对应 FormItem 下方；请求失败给可行动提示
      my.showToast({ content: '提交失败，请检查后重试', duration: 2000 });
    } finally {
      this.setData({ submitting: false });
    }
  },

  onDeleteTap(e) {
    this.setData({ deleteVisible: true, deleteIndex: e.currentTarget.dataset.index });
  },

  // 第 1 个 footer 按钮为确认（按钮索引字段以安装版本为准）
  onDeleteButtonTap(e) {
    const index = e.currentTarget.dataset.index;
    if (String(index) !== '1') {
      this.setData({ deleteVisible: false });
      return;
    }
    const target = this.data.deleteIndex;
    this.setData({ [`list[${target}].deleted`]: true, deleteVisible: false });   // 局部路径更新单行
  },

  onDeleteClose() {
    this.setData({ deleteVisible: false });
  },

  // 页面卸载：弹层收起，异步回调不再 setData
  onUnload() {
    this.setData({ deleteVisible: false, submitting: false });
  },
});
```

```json
// pages/order/index.json —— 只声明本页用到的组件，路径必须指向 es/Xxx/index
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-form": "antd-mini/es/Form/index",
    "ant-form-item": "antd-mini/es/Form/FormItem/index",
    "ant-input": "antd-mini/es/Input/index",
    "ant-button": "antd-mini/es/Button/index",
    "ant-dialog": "antd-mini/es/Dialog/index",
    "ant-list": "antd-mini/es/List/index",
    "ant-list-item": "antd-mini/es/List/ListItem/index"
  }
}
```

## 常见错误对照

| 现象 | 根因 | 正确做法 |
| --- | --- | --- |
| 组件完全不渲染、控制台报找不到组件 | `usingComponents` 写了包名或未构建 npm | 路径写 `antd-mini/es/Xxx/index`，先执行 npm 构建 |
| 首屏白屏、包体积暴涨 | 整包 `import { Button } from 'antd-mini'` | 组件只在 `usingComponents` 声明，JS 只按路径导入工具（如 `antd-mini/es/Form/form`） |
| 调用提示/弹层时报「方法不存在」 | `Toast`、`Dialog` 都是受控组件，没有命令式方法 | 用 `<ant-toast visible>` / `<ant-dialog visible>` 受控，或原生 `my.showToast` / `my.confirm` |
| 样式覆盖无效 | 小程序样式隔离 | 传 `custom-class`，并给页面 json 加 `styleIsolation: 'apply-shared'` |
| 升级依赖后样式错乱 | 改过 node_modules 内样式 | 只在自己的样式文件覆盖，升级前删掉临时 hack |
| 表单校验不触发、直接提交 | 按钮没写 `form-type="submit"` 也没调实例 `submit()` | 表单内按钮写 `form-type="submit"`，或 `onTap` 里 `await this.formRef.submit()` |
| 提交发了两次请求 | `form-type="submit"` 与实例 `submit()` 同时存在 | 只保留一种提交入口，并在请求期间用 `loading` 拦截 |
| 按钮属性不生效 | 照搬 React / antd-mobile 的习惯（写 `type="ghost"`、用提交类属性名、把提交结果做成回调属性） | 以本文与安装版本文档为准：`type` 只有 primary/default/text，提交用 `form-type="submit"`，结果从实例 `submit()` 的 Promise 取 |
| 列表滑动卡顿、白屏 | 全量 `setData` + 一次渲染上千节点 | 局部路径 `setData` + 分页/`recycle-view` |
| 弹层关闭后再打开状态残留 | 只关了一半状态或未重置 data | `onClose` 里统一置 `visible: false` 并重置相关字段 |
| 微信端样式与支付宝不一致 | 微信端 antd-mini 为 beta，原生组件与样式隔离策略不同 | 事件写 `bindtap` / `catchtap`，双端回归，差异处用 `custom-class` 分端覆盖 |
| 页面卸载后报错 | 弹层或异步回调在 `onUnload` 后仍被触发 | 卸载时置 `visible: false`，清理定时器与未完成回调 |

## 自检清单

- [ ] 所有组件按 `antd-mini/es/Xxx/index` 在 `usingComponents` 声明，无整包导入
- [ ] JS 里只按路径导入工具/混入，没有把 `Toast` / `Dialog` 当命令式对象调用
- [ ] 已在目标端（支付宝/微信）执行 npm 构建并通过
- [ ] 未修改 node_modules 样式，覆盖统一走 `custom-class`
- [ ] 表单有 `rules` 与 `initialValues`，只有一种提交入口（`form-type="submit"` 或实例 `submit()`）
- [ ] 所有 `setData` 都是最小粒度，长列表有分页或回收
- [ ] 弹层 `visible` 受控、可关闭、关闭时重置状态
- [ ] 图片与图标资源已压缩，未把大图放进主包
- [ ] 支付宝与微信两端都已回归视觉与交互
