---
skill: antd-mobile
title: ImageUploader
category: 数据录入
names: [ImageUploader]
summary: 图片上传控件，upload 返回 Promise，maxCount 限制数量并受控回显
---

# `ImageUploader`

> 返回目录：[index.md](../index.md)

## 用途
上传本地图片并展示缩略图、上传进度与失败状态，支持多图、数量限制与删除。它把「选图 → 压缩 → 上传 → 回显 → 重传」这条链路封装成一个控件，业务只需要提供一个返回 Promise 的 `upload` 函数。常用于头像、身份证、评价晒图、工单附件。

## 何时使用 / 何时不用
- 用：需要用户上传 1~9 张图片的表单字段。
- 用：评价晒图、售后凭证、实名证件上传。
- 用：需要展示上传失败并可重试的场景。
- 不用：上传非图片文件（PDF、Excel），改用 `FilePicker`。
- 不用：图片只是展示不可更换，改用 `Image` + `ImageViewer`。
- 不用：需要裁剪、旋转、加水印的图片处理，先用专门组件裁剪再接上传。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `upload` | `(file: File) => Promise<ImageUploadItem>` | 必须返回 Promise，resolve 值为 `{ url, key? }` |
| `value` / `onChange` | 已上传图片列表，受控 | 在 `Form.Item` 内由表单接管 |
| `maxCount` | 最多上传张数 | 必填，超过后隐藏上传入口 |
| `multiple` | 是否支持一次多选 | 与 `maxCount` 配合，注意剩余额度 |
| `accept` | 可选文件类型 | 如 `image/*`；限定后仍要在代码里校验类型 |
| `beforeUpload` | 上传前处理（压缩 / 校验） | 返回 `File` 或 `null`（取消上传） |
| `imageMode` | `square` / `circle` | 头像用 `circle`，凭证用 `square` |
| `renderItem` | 自定义缩略图渲染 | 需要加删除按钮或角标时使用 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则缩略图网格、上传按钮与进度遮罩样式全部异常。
2. `upload` 里只做上传，不写 UI 提示（成功 / 失败由组件状态表达），也不要在里面改表单其他字段。
3. 上传前必须压缩：手机直出原图 3~10MB，弱网下极易超时；用 `beforeUpload` 把长边压到 1280~1600。
4. `accept="image/*"` 只是唤起相册的提示，不能阻止用户选 HEIC 等格式；要在 `beforeUpload` 里校验 MIME 与体积。
5. `maxCount` 必须与后端限制一致，并在 UI 上体现「已上传 x/9」，避免用户反复尝试。
6. iOS 拍照上传的图片带 EXIF 旋转信息，服务端要按 EXIF 纠正方向，否则预览是横的。
7. 删除图片要同步表单值（由 `onChange` 自动完成），不要自己再维护一份列表导致状态双写。
8. 提交表单前检查是否仍有图片处于「上传中」，此时应拦截提交或等待其完成。

## 反例
```tsx
// 错误：upload 里写 Toast 提示；没有压缩直接传原图；maxCount 与后端不一致
<ImageUploader
  upload={async (file) => {
    const res = await api.upload(file);      // 原图直传，弱网超时
    Toast.show({ content: '上传成功' });
    return { url: res.url };
  }}
/>
```

## 示例
```tsx
import { Form, ImageUploader, Toast, type ImageUploadItem } from 'antd-mobile';

// 上传前压缩：长边限制 1280，避免原图直传超时
async function compress(file: File): Promise<File> {
  if (file.size < 1024 * 1024) return file;
  const bitmap = await createImageBitmap(file);
  const scale = 1280 / Math.max(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob: Blob = await new Promise((r) => canvas.toBlob((b) => r(b!), 'image/jpeg', 0.8));
  return new File([blob], 'upload.jpg', { type: 'image/jpeg' });
}

export function EvidenceForm() {
  async function upload(file: File): Promise<ImageUploadItem> {
    const res = await api.upload(await compress(file));   // 只负责上传
    return { url: res.url, key: res.key };
  }

  return (
    <Form layout="vertical" onFinish={(v) => api.submit(v)}>
      <Form.Item name="images" label="上传凭证" rules={[{ required: true, message: '请至少上传 1 张' }]}>
        <ImageUploader
          upload={upload}
          maxCount={3}
          multiple
          accept="image/*"
          beforeUpload={(file) => {
            // accept 拦不住体积与格式，必须再校验
            if (!file.type.startsWith('image/')) {
              Toast.show({ content: '请选择图片文件', duration: 2000 });
              return null;
            }
            return file.size > 10 * 1024 * 1024
              ? (Toast.show({ content: '图片不能超过 10MB', duration: 2000 }), null)
              : file;
          }}
        />
      </Form.Item>
    </Form>
  );
}
```
