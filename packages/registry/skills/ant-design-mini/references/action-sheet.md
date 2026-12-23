---
skill: ant-design-mini
title: ActionSheet
category: 反馈
names: [ActionSheet]
summary: 底部动作列表弹层，actions 每项声明文案与状态，破坏性动作需二次确认
---

# `ActionSheet`

> Ant Design Mini（ant-design-mini）· 分类：反馈
> 返回目录：[index.md](../index.md)

## 用途

从底部弹出的动作选择列表：更多操作（编辑/分享/删除）、选择图片来源（拍照/相册）。比行内堆按钮更省空间，也比 `Dialog` 更适合"多个平级动作"的选择。

## 何时使用 / 何时不用

**用**
- 一个入口需要展开 3~5 个平级动作（"更多"按钮）。
- 需要选择操作来源（拍照 / 从相册选择）。
- 动作数量超过 2 个且不适合常驻页面。

**不用**
- 只有"确认 / 取消"两选一：改用 `Dialog` 二次确认（`visible` + `footer` 按钮），或用原生 `my.confirm`。
- 需要展示大段内容或表单：改用 `Popup`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `actions` | 动作数组（文案、说明、危险态） | 每项字段以安装版本为准 |
| `visible` | 弹层显示，受控 | 必须配 `onClose` |
| `onAction` | 点击动作回调 | 参数含动作项与索引 |
| `onClose` | 关闭/取消回调 | 蒙层点击也走这里 |
| `cancelText` | 取消按钮文案 | 与动作数组分开配置 |

## 使用规范

1. `usingComponents` 写 `"ant-action-sheet": "antd-mini/es/ActionSheet/index"`，与使用页同包声明。
2. 破坏性动作（删除、解绑）要标危险色并再走一次二次确认（受控 `Dialog` 的 `visible` + `footer` 按钮，或原生 `my.confirm`），一次点击即删除几乎必然被误触。
3. 顺序按使用频率排列：高频在前、危险动作放最后。
4. `onAction` 里先关闭弹层再执行业务，动作慢时弹层会一直停在屏幕上。
5. 不要在 `onAction` 里同时发起请求与跳转：用 `await` 串行，否则跳转后请求被中断。
6. `visible` 关闭路径覆盖取消、蒙层、动作点击三处；页面 `onUnload` 前置 false；底部弹层需确认最后一项不被 Home 条遮挡。
7. 微信端的 `antd-mini` 支持为 beta：事件写法为 `bindactiontap` / `bindclose`，二次确认改用 `wx.showModal`，双端都要真机回归。

## 反例

```xml
<!-- 错误：删除动作没有二次确认，一次误触即删除数据 -->
<ant-action-sheet visible="{{visible}}" actions="{{[{ text: '删除' }]}}" onAction="onDelete" />
```

## 示例

```xml
<!-- pages/detail/index.axml -->
<ant-button type="default" onTap="onOpenMore">更多操作</ant-button>
<ant-action-sheet visible="{{sheetVisible}}" actions="{{actions}}" onAction="onAction" onClose="onSheetClose" />
```

```js
// pages/detail/index.js：先关弹层，再按动作分发
Page({
  data: {
    sheetVisible: false,
    actions: [{ text: '编辑' }, { text: '分享' }, { text: '删除', danger: true }],
  },
  onOpenMore() { this.setData({ sheetVisible: true }); },
  onSheetClose() { this.setData({ sheetVisible: false }); },
  onAction(e) {
    const { text } = e;                       // 具体字段以安装版本为准
    this.setData({ sheetVisible: false });    // 先关闭弹层
    if (text === '删除') {
      // 二次确认用支付宝原生确认框，不引入受控 Dialog 时最轻
      my.confirm({
        title: '确认删除',
        content: '删除后不可恢复',
        confirmButtonText: '删除',
        success: (res) => { if (res.confirm) this.doDelete(); },
      });
      return;
    }
    if (text === '分享') this.doShare();
  },
  doDelete() {
    my.request({ url: '/api/item/delete', method: 'POST' })
      .then(() => my.showToast({ content: '已删除', duration: 2000 }));
  },
  doShare() { /* 分享逻辑 */ },
});
```
