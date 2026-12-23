---
skill: ant-design-react
title: Upload
category: 数据录入
names: [Upload, Upload.Dragger]
summary: 文件上传控件，支持点击与拖拽、手动上传、上传列表与进度管理
---

# `Upload` / `Upload.Dragger`

> 返回目录：[index.md](../index.md)

## 用途
上传图片、附件、导入文件。视觉上是一个按钮或拖拽区域，下方带已选文件列表与进度条，可限制类型、大小与数量，也可先选后统一提交。

## 何时使用 / 何时不用
- 用：需要上传单个或多个文件，并展示上传状态。
- 用：需要先选文件、随表单一起提交（手动上传）。
- 用：大文件拖拽导入（`Upload.Dragger`）。
- 不用：只是展示已有图片 → 用 `Image`。
- 不用：需要图片裁剪/编辑 → 用 `Image` 预览配合第三方裁剪库。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `fileList` + `onChange({ fileList })` | 受控文件列表 | 必须从回调里取新列表写回，不能自己拼 |
| `beforeUpload` | 上传前拦截 `(file) => boolean \| Promise` | 返回 `Upload.LIST_IGNORE` 可丢弃该文件 |
| `customRequest` | 替换默认请求实现 | 需要带鉴权头或走内网上传时用 |
| `action` / `headers` | 上传地址与请求头 | token 不要写在 URL 上 |
| `maxCount` | 最大文件数 | 超出时新文件不会加入列表 |
| `listType` | `text` / `picture` / `picture-card` | 头像场景用 `picture-circle` |

## 使用规范
1. 具名导入 `import { Upload } from 'antd'`，`beforeUpload` 里做类型与大小校验，返回 `false` 可阻止自动上传。
2. `fileList` 必须受控并在 `onChange` 里原样写回 `fileList`，手工拼接会丢掉 `status` 与 `uid` 导致进度不更新。
3. 随表单提交时用 `Form.Item valuePropName="fileList" getValueFromEvent={normFile}`，否则表单拿不到文件。
4. 每个文件必须有稳定 `uid`，从接口回填的文件要自己补 `uid`，否则列表复用会出现错行。
5. `maxCount` 与业务限制保持一致，服务端仍需再校验大小与类型，前端校验可被绕过。
6. 上传成功后要拿到服务端返回的 url/id 存进业务数据，不能只依赖 `fileList` 里的临时地址。

## 反例
```tsx
// 错误：onChange 里用拼接而不是回调给的 fileList，进度与状态永远不更新
<Upload fileList={files} onChange={(info) => setFiles([...files, info.file])} />
```

## 示例
```tsx
import { Upload, message, type UploadFile } from 'antd';
import { useState } from 'react';

export function AvatarUpload() {
  const [files, setFiles] = useState<UploadFile[]>([]);
  return (
    <Upload
      fileList={files}
      maxCount={1}
      accept="image/png,image/jpeg"
      listType="picture-circle"
      beforeUpload={(file) => {
        const ok = file.size / 1024 / 1024 < 2;
        if (!ok) message.error('图片不能超过 2MB');
        return ok || Upload.LIST_IGNORE;
      }}
      onChange={({ fileList }) => setFiles(fileList)}
      onRemove={() => setFiles([])}
    >
      {files.length === 0 && '上传头像'}
    </Upload>
  );
}
```
