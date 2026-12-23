---
skill: ant-design-mini
title: ImageUploader
category: 数据录入
names: [ImageUploader]
summary: 图片上传组件，maxCount 限制数量，上传前必须压缩校验且失败项可重试
---

# `ImageUploader`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

选择并预览图片、展示上传进度与失败态：头像、评价晒图、凭证上传。它负责选择与列表展示，真正的上传实现通过属性注入（属性名以安装版本为准）。

## 何时使用 / 何时不用

**用**
- 上传 1~9 张图片并需要缩略图预览。
- 需要限制图片数量（头像 1 张、评价 9 张）。
- 上传失败后需要用户原位重试。

**不用**
- 上传 PDF、Word 等非图片文件：改用 `FilePicker`。
- 只展示已上传图片、不再上传：直接用 `image` + 预览。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `maxCount` | 最大张数 | 与后端限制一致 |
| `onChange` | 图片列表变化回调 | 参数含本地路径与上传状态 |
| `onBeforeUpload` | 上传前钩子（版本支持度不同） | 用于压缩与类型/大小校验 |
| 上传实现 | 通过属性注入上传函数 | 属性名以安装版本为准 |
| `value` | 已有图片列表（回显） | 字段名以安装版本为准 |

## 使用规范

1. `usingComponents` 写 `"ant-image-uploader": "antd-mini/es/ImageUploader/index"`，随使用页面分包引入。
2. 上传前必须校验大小并经压缩，小程序选图常有 3~8MB，不压缩会超时且耗流量。
3. `maxCount` 与后端字段限制一致，前端放开了会在提交时才报错，用户白拍一遍。
4. 上传是异步的：存在上传中/失败项时禁用提交并提示，不能等提交后再失败。
5. 回显只取服务端 URL，本地临时路径（`tempFilePath`）重进后失效，不可持久化。
6. `onChange` 用不可变方式更新列表；两端选图与压缩 API 不同（`my.chooseImage` / `wx.chooseMedia`），上传实现需做端差异封装并双端回归。

## 反例

```js
// 错误：不校验大小直接上传，10MB 原图超时，用户看到"上传中"卡住
onChange(list) { this.setData({ images: list }); this.upload(list); }
```

## 示例

```xml
<!-- pages/comment/index.axml -->
<ant-image-uploader maxCount="{{9}}" onChange="onImagesChange" custom-class="uploader" />
<ant-button type="primary" loading="{{submitting}}" disabled="{{uploading}}">提交评价</ant-button>
```

```js
// pages/comment/index.js：未全部上传成功不允许提交
Page({
  data: { images: [], uploading: false, submitting: false },
  onChange(list) {
    const uploading = list.some((it) => it.status !== 'done');
    this.setData({ images: list, uploading });
    list.filter((it) => !it.status || it.status === 'pending').forEach((it) => this.uploadOne(it));
  },
  async uploadOne(item) {
    try {
      const compressed = await my.compressImage({ filePath: item.path, quality: 70 });
      const res = await my.uploadFile({ url: '/api/upload', filePath: compressed.filePath });
      this.updateItem(item.path, { status: 'done', url: JSON.parse(res.data).url });
    } catch (e) {
      this.updateItem(item.path, { status: 'failed' });   // 失败可重试
    }
  },
  updateItem(path, patch) {
    const images = this.data.images.map((it) => (it.path === path ? { ...it, ...patch } : it));
    this.setData({ images, uploading: images.some((it) => it.status !== 'done') });
  },
});
```
