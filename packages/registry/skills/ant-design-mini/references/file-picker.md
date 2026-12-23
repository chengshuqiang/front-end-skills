---
skill: ant-design-mini
title: FilePicker
category: 数据录入
names: [FilePicker]
summary: 非图片文件选择组件，限制类型与数量并截断长文件名，图片不要用它上传
---

# `FilePicker`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

选择并展示非图片附件：PDF 合同、Excel 对账单、体检报告。它负责"选择 → 展示文件名与大小 → 返回文件路径"，实际上传由业务实现。

## 何时使用 / 何时不用

**用**
- 上传文档类附件（报销凭证、资质材料）。
- 需要展示文件名、大小与删除操作。
- 需要限制文件类型（仅 PDF）与数量。

**不用**
- 上传图片：改用 `ImageUploader`，它有缩略图预览。
- 只需下载/预览文件：用平台下载与打开文档 API，不需要选择器。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `maxCount` | 最多可选文件数 | 与后端限制保持一致 |
| `onChange` | 文件列表变化回调 | 参数含文件名、大小、路径 |
| 类型限制 | 通过属性或选择 API 参数控制 | 字段名以安装版本为准 |
| `value` | 已选文件列表（回显） | 本地临时路径不可持久化 |

## 使用规范

1. `usingComponents` 写 `"ant-file-picker": "antd-mini/es/FilePicker/index"`，与上传页同包声明。
2. 类型与大小校验放在选择之后立即做，不合法当场提示并剔除，不要等到提交才拦。
3. `maxCount` 与后端一致，超出时提示剩余可选数量，而不是静默忽略后续选择。
4. 文件名过长要截断（保留扩展名），用 `custom-class` 控制 `text-overflow`，否则会撑破卡片宽度。
5. 本地临时路径只在当前会话有效，必须先上传换成服务端 URL 再持久化，不要直接存路径。
6. 上传进度与失败态自行维护并允许重试；部分安卓机型返回的文件大小缺失，需后端兜底校验；预览文档的两端 API 名称不同。

## 反例

```js
// 错误：不校验类型就上传，用户选了 200MB 视频，上传卡死
onChange(files) { this.setData({ files }); this.upload(files); }
```

## 示例

```xml
<!-- pages/invoice-file/index.axml -->
<ant-file-picker maxCount="{{3}}" onChange="onFilesChange" />
<view a:for="{{files}}" a:key="path" class="file-row">
  <text class="file-name">{{item.name}}</text>
  <text class="file-del" data-path="{{item.path}}" onTap="onRemove">删除</text>
</view>
```

```js
// pages/invoice-file/index.js：选择后立即校验类型与大小
import { Toast } from 'antd-mini/es/Toast';

Page({
  data: { files: [] },
  onFilesChange(list) {
    const allow = ['pdf', 'xlsx', 'xls', 'docx'];
    const files = [];
    for (const f of list) {
      const ext = (f.name || '').split('.').pop().toLowerCase();
      if (!allow.includes(ext)) { Toast.show({ content: `仅支持 ${allow.join('/')}`, duration: 2000 }); continue; }
      if (f.size > 10 * 1024 * 1024) { Toast.show({ content: '单个文件不能超过 10MB', duration: 2000 }); continue; }
      files.push(f);
    }
    this.setData({ files });
  },
  onRemove(e) {
    const path = e.currentTarget.dataset.path;
    this.setData({ files: this.data.files.filter((f) => f.path !== path) });
  },
});
```
