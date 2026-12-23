---
name: ant-design-mini
title: Ant Design Mini
package: antd-mini
description: Ant Design Mini 小程序开发规范：Button/Form/Input/Picker/Popup/Dialog/Toast/List/Card/Tabs/TabBar/Steps/Filter/ImageUploader 等组件的选型与写法约束、usingComponents 声明与 antd-mini/es 按需路径、Form 的 rules 与 submit/reset 实例方法、custom-class 与 styleIsolation 样式覆盖、setData 局部更新与分包体积控制、支付宝与微信端差异回归。当项目依赖 antd-mini 或在支付宝/微信小程序中使用 antd 风格组件时使用。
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

## 通用规范

1. **按组件路径引入，禁止整包**：`usingComponents` 必须写 `antd-mini/es/Xxx/index`；JS 中写 `import { Button } from 'antd-mini/es/Button'`。禁止 `import { Button } from 'antd-mini'` 整包引入，否则分包体积与首屏时间明显变差。
2. **先构建 npm 再运行**：支付宝需在 IDE 执行「npm 构建」，微信需勾选「使用 npm 模块」并构建 npm；未构建时组件路径解析失败、页面白屏。
3. **数据流单向**：所有受控组件的 `value` / `checked` 由 `data` 提供，回调里只 `setData` 新值，不在回调里改 DOM 或缓存引用。
4. **setData 最小化**：只更新变化字段，列表项用路径写法 `this.setData({ 'list[3].status': 'paid' })`，禁止整表回写导致长列表重排。
5. **表单走 `rules`**：校验规则声明在 `form` 的 `rules` 上，提交入口用按钮的 `htmlType="submit"` 或 `form.submit()`，`onFinish` 才发请求。
6. **样式只通过 `custom-class` 覆盖**：配合 `styleIsolation: 'apply-shared'`；禁止修改 node_modules 内组件样式（升级即失效），禁止用 `!important` 大面积压制。
7. **长列表分页或回收**：超过 100 条用分页增量加载或 `recycle-view` 回收组件，禁止一次渲染上千节点。
8. **弹层命令式调用要防泄漏**：`Dialog.confirm` / `Toast.show` 在页面 `onUnload` 后不要再调用；弹层关闭时清理定时器与请求。
9. **跨端双回归**：同一套代码在支付宝与微信端渲染细节不同（原生组件、样式隔离、字体），两端都要回归视觉与交互。
10. **字号与安全区**：单位用 `rpx`（微信）或 `px`+750 设计稿换算，底部固定栏预留安全区（`SafeArea` 组件或 `env(safe-area-inset-bottom)`，以目标端支持为准）。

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

```js
// pages/order/index.js —— 表单校验 + 局部 setData + 弹层命令式调用
// 按需引入命令式能力（具名导出，具体导出名以安装版本为准），禁止整包 import
import { Dialog } from 'antd-mini/es/Dialog';
import { Toast } from 'antd-mini/es/Toast';

Page({
  data: {
    form: 'orderForm',                 // 表单唯一标识，与 Form 的 form 属性一致
    rules: [{ required: true, message: '请输入收货人姓名' }],
    receiver: '',
    list: [],
    filterVisible: false,
  },

  // 只更新单个字段，不整表回写
  onReceiverChange(value) {
    this.setData({ receiver: value });
  },

  // 校验通过才会触发
  async onFinish() {
    try {
      const res = await my.request({
        url: '/api/order',
        method: 'POST',
        data: { receiver: this.data.receiver },
      });
      Toast.show({ content: '已提交', duration: 2000 });   // 必须给时长
      this.setData({ list: [...this.data.list, res.data] });
    } catch (err) {
      Toast.show({ content: '提交失败，请重试', duration: 2000 });
    }
  },

  onFinishFailed(error) {
    console.warn('校验失败', error);   // 定位首个错误字段，必要时滚动到该字段
  },

  onDelete(e) {
    const index = e.currentTarget.dataset.index;
    Dialog.confirm({
      title: '删除确认',
      content: '删除后不可恢复',
      onConfirm: () => {
        this.setData({ [`list[${index}].deleted`]: true });  // 局部路径更新
      },
    });
  },

  // 页面卸载后不再调用弹层，避免泄漏
  onUnload() {
    this.setData({ filterVisible: false });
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
    "ant-list": "antd-mini/es/List/index",
    "ant-list-item": "antd-mini/es/List/ListItem/index",
    "ant-popup": "antd-mini/es/Popup/index"
  }
}
```

## 常见错误对照

| 现象 | 根因 | 正确做法 |
| --- | --- | --- |
| 组件完全不渲染、控制台报找不到组件 | `usingComponents` 写了包名或未构建 npm | 路径写 `antd-mini/es/Xxx/index`，先执行 npm 构建 |
| 首屏白屏、包体积暴涨 | JS 中整包 `import { Button } from 'antd-mini'` | 按组件路径引入（`antd-mini/es/Button`），组件声明随页面分包 |
| 样式覆盖无效 | 小程序样式隔离 | 传 `custom-class`，并给页面 json 加 `styleIsolation: 'apply-shared'` |
| 升级依赖后样式错乱 | 改过 node_modules 内样式 | 只在自己的样式文件覆盖，升级前删掉临时 hack |
| 表单校验不触发、直接提交 | `form` 标识未绑定或未用 `form.submit()` | `Form` 与 `form` 属性同名，提交入口用 `htmlType="submit"` |
| 提交发了两次请求 | 按钮 submit 与 `form.submit()` 同时存在 | 只保留一种提交入口，并在请求期间禁用按钮 |
| 列表滑动卡顿、白屏 | 全量 `setData` + 一次渲染上千节点 | 局部路径 `setData` + 分页/`recycle-view` |
| 弹层关闭后再打开状态残留 | 未销毁子节点或未重置 data | 关闭时重置相关字段，或使用版本提供的销毁属性 |
| 微信端样式与支付宝不一致 | 两端原生组件与样式隔离策略不同 | 双端回归，差异处用 `custom-class` 分端覆盖 |
| 页面卸载后报错 | `Dialog`/`Toast` 在 `onUnload` 后仍被调用 | 卸载时清理定时器与未完成回调 |

## 自检清单

- [ ] 所有组件按 `antd-mini/es/Xxx/index` 按需引入，无整包导入
- [ ] 已在目标端（支付宝/微信）执行 npm 构建并通过
- [ ] 未修改 node_modules 样式，覆盖统一走 `custom-class`
- [ ] 表单有 `rules`，提交只在 `onFinish`，且只有一种提交入口
- [ ] 所有 `setData` 都是最小粒度，长列表有分页或回收
- [ ] 弹层 `visible` 受控、可关闭、关闭时重置状态
- [ ] 图片与图标资源已压缩，未把大图放进主包
- [ ] 支付宝与微信两端都已回归视觉与交互
