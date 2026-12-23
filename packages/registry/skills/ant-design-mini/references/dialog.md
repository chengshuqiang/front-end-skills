---
skill: ant-design-mini
title: Dialog
category: 反馈
names: [Dialog]
summary: 二次确认对话框，支持 Dialog.confirm 命令式与 visible 受控两种写法
---

# `Dialog`

> Ant Design Mini（ant-design-mini）· 分类：反馈
> 返回目录：[index.md](../index.md)

## 用途

需要用户明确做出决定前的确认框：删除确认、退出登录、放弃编辑。命令式 `Dialog.confirm(...)` 写法最短，`visible` 受控适合需要自定义内容或与页面状态强耦合的场景。

## 何时使用 / 何时不用

**用**
- 不可恢复操作前的二次确认（删除、解绑、清空）。
- 需要用户二选一且必须表态（"是否保存草稿"）。
- 关键流程的中断提示（"离开将丢失已填内容"）。

**不用**
- 操作结果提示（已保存、复制成功）：改用 `Toast.show`。
- 展示长内容、表单、滚动列表：改用 `Popup` 或独立页面。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `Dialog.confirm({...})` | 命令式确认框 | 需按路径引入后才能调用 |
| `title` / `content` | 标题与正文 | 正文写清后果，不超过 2 行 |
| `confirmText` / `cancelText` | 按钮文案 | 动作用动词（"删除""退出"） |
| `onConfirm` / `onCancel` | 确认与取消回调 | 请求放在 `onConfirm` 里 |
| `visible` | 受控显示（自定义内容时） | 需配 `onClose` |

## 使用规范

1. 命令式用法要按路径引入：`import { Dialog } from 'antd-mini/es/Dialog'`，整包引入会明显增大包体积。
2. 不可恢复操作必须二次确认，确认按钮文案用具体动词，不要写"确定"。
3. `onConfirm` 里发请求并防重复：确认后再点一次会重复提交，需标志位或 `loading` 拦截。
4. 页面 `onUnload` 后不要再调用 `Dialog.confirm`，异步回调里调用会报错或弹层残留。
5. 正文不超过两行，长文案在小屏会被截断，需完整说明请改用 `Popup`；同一流程只用一种确认形态（`Dialog` 或 `Modal`），危险操作把取消放前面降低误触。

## 反例

```js
// 错误：整包引入，且确认后无防重复，连续点击提交多次
import { Dialog } from 'antd-mini';
Dialog.confirm({ title: '删除', onConfirm: () => this.doDelete() });
```

## 示例

```xml
<!-- pages/address/index.axml -->
<ant-list-item a:for="{{list}}" a:key="id" title="{{item.name}}">
  <text slot="extra" data-id="{{item.id}}" onTap="onDeleteTap">删除</text>
</ant-list-item>
```

```js
// pages/address/index.js：命令式确认 + 防重复提交
import { Dialog } from 'antd-mini/es/Dialog';
import { Toast } from 'antd-mini/es/Toast';

Page({
  data: { list: [], deleting: false },
  onDeleteTap(e) {
    const id = e.currentTarget.dataset.id;
    Dialog.confirm({ title: '删除地址', content: '删除后不可恢复，确认删除？', confirmText: '删除',
      cancelText: '再想想', onConfirm: () => this.doDelete(id) });
  },
  async doDelete(id) {
    if (this.data.deleting) return;        // 防重复
    this.setData({ deleting: true });
    try {
      await my.request({ url: `/api/address/${id}`, method: 'DELETE' });
      this.setData({ list: this.data.list.filter((it) => it.id !== id) });
      Toast.show({ content: '已删除', duration: 2000 });
    } catch (err) {
      Toast.show({ content: '删除失败，请重试', duration: 2000 });
    } finally {
      this.setData({ deleting: false });
    }
  },
});
```
