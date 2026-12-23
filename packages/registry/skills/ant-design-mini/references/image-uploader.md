---
skill: ant-design-mini
title: ImageUploader
category: 数据录入
names: [ImageUploader]
summary: 图片上传组件，maxCount 限制数量，onChange 后自行压缩上传并让失败项可重试，上传中禁用提交
---

# `ImageUploader`

> Ant Design Mini（ant-design-mini）· 分类：数据录入
> 返回目录：[index.md](../index.md)

## 用途

选择并预览图片、展示上传进度与失败态：头像、评价晒图、凭证上传。组件负责选择与列表展示，真正的上传由业务在 `onChange` 拿到本地文件后自己完成（上传实现通过属性注入，属性名以安装版本为准）。

## 何时使用 / 何时不用

**用**
- 上传 1~9 张图片并需要缩略图预览。
- 需要限制图片数量（头像 1 张、评价 9 张）。
- 上传失败后需要用户原位重试。

**不用**
- 上传 PDF、Word 等非图片文件：改用 `FilePicker`。
- 只展示已上传图片、不再上传：直接用 `image` + 预览。
- 需要后端直传签名等复杂流程：在 `onChange` 里走自己的上传管线，不要让组件兜底。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `maxCount` | 最大张数 | 与后端限制一致 |
| `onChange` | 图片列表变化回调 | 参数含本地路径与状态字段，字段名以安装版本为准 |
| `value` | 已有图片列表（回显） | 只放服务端 URL，不放临时路径 |
| 上传实现 | 通过属性注入上传函数 | 属性名与签名以安装版本为准 |
| `custom-class` | 业务类名 | 需 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-image-uploader": "antd-mini/es/ImageUploader/index"`，随使用页面分包引入。
2. 上传前必须校验大小并经压缩，小程序选图常有 3~8MB，不压缩会超时且耗流量。
3. `maxCount` 与后端字段限制一致，前端放开了会在提交时才报错，用户白拍一遍。
4. 上传是异步的：存在上传中/失败项时禁用提交并提示，不能等提交后再失败。
5. 回显只取服务端 URL，本地临时路径（`tempFilePath`）重进后失效，不可持久化。
6. `onChange` 用不可变方式更新列表；模板里的事件名与 JS 方法名必须一致，否则上传逻辑不会触发。
7. 两端选图与压缩 API 不同（`my.chooseImage` / `wx.chooseMedia`），上传实现需做端差异封装；微信端 `antd-mini` 为 beta，需双端回归选图、压缩与上传。

## 反例

```xml
<!-- 错误：模板回调名与 JS 方法名不一致（模板 onImagesChange，JS 里写的是 onChange），上传逻辑不会执行 -->
<ant-image-uploader maxCount="{{9}}" onChange="onImagesChange" />
```

```js
// 错误：既没校验大小、方法名也与模板声明的回调名不匹配
onChange(list) { this.setData({ images: list }); this.upload(list); }
```

## 示例

```xml
<!-- pages/comment/index.axml -->
<ant-image-uploader maxCount="{{9}}" onChange="onImagesChange" custom-class="uploader" />
<ant-button type="primary" inline="{{false}}" loading="{{submitting}}" disabled="{{uploading}}"
  onTap="onSubmit">提交评价</ant-button>
```

```js
// pages/comment/index.js：未全部上传成功不允许提交
Page({
  data: { images: [], uploading: false, submitting: false },

  onImagesChange(list) {
    const uploading = list.some((it) => it.status !== 'done');
    this.setData({ images: list, uploading });
    list
      .filter((it) => !it.status || it.status === 'pending')
      .forEach((it) => this.uploadOne(it));
  },

  async uploadOne(item) {
    try {
      const compressed = await my.compressImage({ filePath: item.path, quality: 70 });
      const res = await my.uploadFile({ url: '/api/upload', filePath: compressed.filePath });
      this.updateItem(item.path, { status: 'done', url: JSON.parse(res.data).url });
    } catch (e) {
      this.updateItem(item.path, { status: 'failed' });   // 失败可重试
      my.showToast({ content: '图片上传失败，点击图片可重试', duration: 2000 });
    }
  },

  updateItem(path, patch) {
    const images = this.data.images.map((it) => (it.path === path ? { ...it, ...patch } : it));
    this.setData({ images, uploading: images.some((it) => it.status !== 'done') });
  },

  onSubmit() {
    if (this.data.uploading) return my.showToast({ content: '图片还在上传，请稍候', duration: 2000 });
    if (!this.data.images.length) return my.showToast({ content: '请至少上传一张图片', duration: 2000 });
    this.setData({ submitting: true });
    my.request({
      url: '/api/comment',
      method: 'POST',
      data: { images: this.data.images.map((it) => it.url) },
    })
      .then(() => my.showToast({ content: '提交成功', duration: 2000 }))
      .finally(() => this.setData({ submitting: false }));
  },
});
```

```json
// pages/comment/index.json
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-image-uploader": "antd-mini/es/ImageUploader/index",
    "ant-button": "antd-mini/es/Button/index"
  }
}
```
