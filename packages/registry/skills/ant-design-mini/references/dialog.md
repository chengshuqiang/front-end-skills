---
skill: ant-design-mini
title: Dialog
category: 反馈
names: [Dialog]
summary: 二次确认对话框，受控组件：visible + title/content + footer 按钮 + onButtonTap；轻量确认也可用 my.confirm
---

# `Dialog`

> Ant Design Mini（ant-design-mini）· 分类：反馈
> 返回目录：[index.md](../index.md)

## 用途

需要用户明确做出决定前的确认框：删除确认、退出登录、放弃编辑。`Dialog` 是受控组件，`visible` 决定显示，`footer` 决定按钮组，`onButtonTap` / `onCancelButtonTap` 拿到用户的选择；不想引入组件时可直接用支付宝原生 `my.confirm({ title, content, success })`。

## 何时使用 / 何时不用

**用**
- 不可恢复操作前的二次确认（删除、解绑、清空）。
- 需要用户二选一且必须表态（"是否保存草稿"）。
- 关键流程的中断提示（"离开将丢失已填内容"）。

**不用**
- 操作结果提示（已保存、复制成功）：改用 `Toast` 或 `my.showToast`。
- 展示长内容、表单、滚动列表：改用 `Popup` 或独立页面。
- 需要自定义内容结构（图片 + 列表 + 按钮组）：改用 `Modal`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `visible` | 是否显示，受控 | 必须配 `onClose`，关闭时置 `false` |
| `title` / `content` | 标题与正文 | 正文写清后果，不超过 2 行 |
| `footer` | 按钮组：`{ buttons: [{ text, type }], layout }` | `type` 取 `default` / `primary` 等按钮类型 |
| `onButtonTap` | 点击 footer 按钮 | 参数携带被点按钮信息，索引字段以安装版本为准 |
| `onCancelButtonTap` | 点击取消按钮（版本提供时） | 与 `onButtonTap` 二选一使用，避免双触发 |
| `onClose` | 关闭回调（蒙层、关闭图标） | 必须在这里把 `visible` 置 `false` |
| `closable` / `maskClosable` | 是否显示关闭图标 / 蒙层可点关闭 | 危险操作建议 `maskClosable` 关掉 |
| `destroyOnClose` | 关闭时销毁内部节点 | 版本支持度不同，以安装版本为准 |

## 使用规范

1. 组件在 `usingComponents` 里声明 `"ant-dialog": "antd-mini/es/Dialog/index"`；`Dialog` 是受控组件，不提供「组件名 + 方法名」的命令式调用，不要按路径 `import { Dialog }` 后当对象用。
2. 按钮一律写在 `footer` 里（`buttons` 数组），危险动作的确认按钮用 `type="primary"` 并配具体动词（"删除"而不是"确定"）。
3. `onButtonTap` 里先用按钮索引区分确认与取消（索引字段以安装版本为准），再执行业务；取消只关弹层，不要复用同一段逻辑。
4. 确认后发请求要防重复：点确认后立刻 `setData({ 提交中标志: true })` 或用页面 loading 拦截，弹层本身不拦截重复点击。
5. `onClose` 必须把 `visible` 置 `false` 并重置相关字段；页面 `onUnload` 后不要再 `setData` 打开弹层，异步回调里先判断页面状态。
6. 需要最短写法时用原生 `my.confirm({ title, content, confirmButtonText, success })`，在 `success` 里判断 `res.confirm`；微信端替换为 `wx.showModal({ title, content, success })`，双端都要回归。
7. 正文不超过两行，长文案在小屏会被截断，需完整说明请改用 `Popup`；同一流程只用一种确认形态（`Dialog` 或 `Modal`），危险操作把取消放前面降低误触。

## 反例

```js
// 错误：把 Dialog 当命令式对象调用，组件只受 visible + footer 控制
import { Dialog } from 'antd-mini/es/Dialog';
// antd-mini 的 Dialog 是模板组件：必须在 axml 里声明 <ant-dialog visible="{{...}}" />，
// 这里 import 到的对象上没有任何触发确认框的方法，业务回调要写在 footer 按钮的 onButtonTap 里
```

```xml
<!-- 错误：没绑 onClose，点蒙层关不掉，visible 永远是 true -->
<ant-dialog visible="{{deleteVisible}}" title="删除地址" />
```

## 示例

```xml
<!-- pages/address/index.axml -->
<ant-list>
  <ant-list-item a:for="{{list}}" a:key="id" title="{{item.name}}">
    <text slot="extra" data-id="{{item.id}}" onTap="onDeleteTap">删除</text>
  </ant-list-item>
</ant-list>

<ant-dialog visible="{{deleteVisible}}" title="删除地址" content="删除后不可恢复，确认删除？"
  footer="{{deleteFooter}}" maskClosable="{{false}}"
  onButtonTap="onDialogButtonTap" onClose="onDialogClose" />
```

```js
// pages/address/index.js：受控弹层 + footer 按钮 + 防重复提交
Page({
  data: {
    list: [],
    deleteVisible: false,
    deleteId: '',
    deleting: false,
    // footer.buttons 可用字段（layout、按钮宽度等）以安装版本为准
    deleteFooter: {
      buttons: [{ text: '再想想', type: 'default' }, { text: '删除', type: 'primary' }],
    },
  },
  onDeleteTap(e) {
    this.setData({ deleteVisible: true, deleteId: e.currentTarget.dataset.id });
  },
  onDialogButtonTap(e) {
    const index = e.currentTarget.dataset.index;      // 按钮索引字段以安装版本为准
    if (String(index) !== '1') {                      // 第 0 个是取消
      this.setData({ deleteVisible: false });
      return;
    }
    this.doDelete(this.data.deleteId);
  },
  async doDelete(id) {
    if (this.data.deleting) return;                   // 防重复
    this.setData({ deleting: true });
    try {
      await my.request({ url: `/api/address/${id}`, method: 'DELETE' });
      this.setData({ list: this.data.list.filter((it) => it.id !== id), deleteVisible: false });
      my.showToast({ content: '已删除', duration: 2000 });
    } catch (err) {
      my.showToast({ content: '删除失败，请重试', duration: 2000 });
    } finally {
      this.setData({ deleting: false });
    }
  },
  onDialogClose() {
    this.setData({ deleteVisible: false });
  },
});
```

```json
// pages/address/index.json
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-list": "antd-mini/es/List/index",
    "ant-list-item": "antd-mini/es/List/ListItem/index",
    "ant-dialog": "antd-mini/es/Dialog/index"
  }
}
```

```js
// 更轻的写法：支付宝原生确认框，不引入组件
my.confirm({
  title: '删除地址',
  content: '删除后不可恢复，确认删除？',
  confirmButtonText: '删除',
  success: (res) => {
    if (res.confirm) this.doDelete(this.data.deleteId);
  },
});
```
