---
skill: ant-design-mini
title: JS 按路径导入
category: 引入方式
names: [JS 按路径导入]
summary: 需要命令式能力时按 antd-mini/es/组件名 具名导入，禁止从包根整包引入
---

# `JS 按路径导入`

> Ant Design Mini（ant-design-mini）· 分类：引入方式
> 返回目录：[index.md](../index.md)

## 用途

在 JS 逻辑里使用组件的命令式能力（`Toast.show`、`Dialog.confirm`）或引用组件的静态方法时，按 `antd-mini/es/组件名` 具名导入。路径导入能让构建工具只打包用到的组件，避免整包进入主包。

## 何时使用 / 何时不用

**用**
- 需要命令式弹层能力（`Toast`、`Dialog`）。
- 需要在 JS 中引用组件暴露的实例方法或常量。
- 需要在自定义封装（工具函数）里调用组件能力。

**不用**
- 只在模板里用组件：只写 `usingComponents` 即可，不需要 JS 导入。
- 想导入整包统一入口：禁止，会显著增大包体积。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `import { Toast } from 'antd-mini/es/Toast'` | 按组件路径具名导入 | 路径不带 `/index` |
| `import { Dialog } from 'antd-mini/es/Dialog'` | 命令式确认框 | 同上 |
| 导出名 | 与组件名一致 | 具体导出名以安装版本为准 |

## 使用规范

1. 路径统一写 `antd-mini/es/组件名`（模板里才用 `es/组件名/index`），两者不要混写，混写会解析失败。
2. 禁止 `import { Button } from 'antd-mini'` 整包引入：会把所有组件打进主包，首屏明显变慢。
3. 不要从 `lib` 目录导入：构建产物路径不稳定，升级后可能变动。
4. 导入后确认导出名：命令式对象在不同版本中的导出形式可能不同，以安装版本为准。
5. 只在真正使用该能力的页面/工具文件里导入，避免公共文件导入后被所有页面连带引入。
6. 命令式调用要配合生命周期：页面 `onUnload` 后不再调用，跳转前先关闭提示；升级后若构建报错，优先检查导入路径是否仍存在。

## 反例

```js
// 错误：整包引入，所有组件进入主包
import { Toast, Dialog } from 'antd-mini';
```

```js
// 错误：从 lib 目录导入，升级后路径可能不存在
import { Toast } from 'antd-mini/lib/Toast';
```

## 示例

```js
// pages/order/index.js：按路径导入命令式能力
import { Toast } from 'antd-mini/es/Toast';
import { Dialog } from 'antd-mini/es/Dialog';

Page({
  data: { unloaded: false },
  onDeleteTap(e) {
    const id = e.currentTarget.dataset.id;
    Dialog.confirm({
      title: '删除订单', content: '删除后不可恢复，确认删除？', confirmText: '删除',
      onConfirm: () => this.doDelete(id),
    });
  },
  async doDelete(id) {
    try {
      await my.request({ url: `/api/order/${id}`, method: 'DELETE' });
      if (this.data.unloaded) return;
      Toast.show({ content: '已删除', duration: 2000 });
    } catch (err) {
      if (this.data.unloaded) return;
      Toast.show({ content: '删除失败，请重试', duration: 2000 });
    }
  },
  onUnload() {
    this.data.unloaded = true;
    Toast.hide();
  },
});
```
