---
skill: antd-mobile
title: FilePicker
category: 数据录入
names: [FilePicker]
summary: 选择本地非图片文件，accept 限定类型并在业务侧校验体积
---

# `FilePicker`

> 返回目录：[index.md](../index.md)

## 用途
选择本地文件（PDF、Word、Excel、压缩包等）并展示文件名，常用于上传证件、合同、报表、工单附件。它只负责「选文件」并把 `File` 对象交给业务，不做上传。因为不涉及图片预览，交互比 `ImageUploader` 轻，通常作为触发节点包裹某个按钮或列表项。

## 何时使用 / 何时不用
- 用：上传 PDF / Word / Excel 等文档类附件。
- 用：一次上传多个文件（`multiple`）。
- 用：需要限制文件类型与数量，并展示已选文件列表。
- 不用：上传图片，改用 `ImageUploader`（有缩略图与图片压缩能力）。
- 不用：只是下载 / 预览已有文件，用普通链接或 `ImageViewer`。
- 不用：需要读取文件内容做解析展示，选完文件后自行用 `FileReader` 处理。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `accept` | 允许的类型，如 `.pdf,.docx` 或 MIME | 只是唤起选择器时的过滤提示，必须再校验 |
| `multiple` | 是否多选 | 与 `maxCount` 配合限制数量 |
| `maxCount` | 最多选择数量 | 超出部分组件会忽略，业务要提示 |
| `value` | 已选文件数组 | 受控，配 `onChange` |
| `onChange` | 文件列表变化回调 | 参数为 `File[]`，在此触发上传 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则触发节点的默认样式与已选文件区排版异常。
2. `accept` 只是选择器的过滤提示，iOS 与部分安卓文件管理器会忽略，必须在 `onChange` 里校验扩展名与 MIME。
3. 文件体积必须校验（移动端建议单文件 ≤20MB），超限要在选择后立刻提示并移出列表，不要让用户等到上传失败。
4. 上传动作由业务在 `onChange` 里发起，`FilePicker` 本身不上传，也不展示进度；进度要用 `ProgressBar` 或列表状态自行实现。
5. `multiple` 时 `maxCount` 与后端限制一致，超出部分要给明确提示（「最多 3 个文件」）。
6. 文件名很长时用 `Ellipsis` 截断中间，保留扩展名，否则用户分不清是哪个文件。
7. iOS 上从「文件」App 选择的 iCloud 文件可能是懒加载的，读取前要确保下载完成，`upload` 要用 `File` 对象而非路径。

## 反例
```tsx
// 错误：只靠 accept 限制类型，用户仍能选到其他文件；不校验体积，等到上传超时才报错
<FilePicker accept=".pdf" onChange={(files) => upload(files)} />
```

## 示例
```tsx
import { FilePicker, List, ProgressBar, Toast } from 'antd-mobile';
import { useState } from 'react';

const MAX_SIZE = 20 * 1024 * 1024;   // 单文件 20MB
const ALLOWED = ['.pdf', '.doc', '.docx'];

export function AttachmentField() {
  const [files, setFiles] = useState<File[]>([]);
  const [percent, setPercent] = useState<number | null>(null);

  async function onChange(next: File[]) {
    // accept 不可靠，这里必须校验扩展名与体积
    const valid = next.filter((f) => {
      const okType = ALLOWED.some((ext) => f.name.toLowerCase().endsWith(ext));
      if (!okType) Toast.show({ content: `${f.name} 类型不支持`, duration: 2000 });
      if (f.size > MAX_SIZE) Toast.show({ content: `${f.name} 超过 20MB`, duration: 2000 });
      return okType && f.size <= MAX_SIZE;
    });

    setFiles(valid);
    if (valid.length === 0) return;

    setPercent(0);
    // 上传动作由业务负责，组件只管选文件
    await api.uploadFiles(valid, (p) => setPercent(Math.round(p * 100)));
    setPercent(null);
  }

  return (
    <List header="合同附件">
      <FilePicker accept={ALLOWED.join(',')} multiple maxCount={3} value={files} onChange={onChange}>
        <div style={{ padding: 12, color: 'var(--adm-color-primary)' }}>选择文件（最多 3 个）</div>
      </FilePicker>

      {files.map((f) => (
        <List.Item key={f.name} description={`${(f.size / 1024 / 1024).toFixed(1)} MB`}>
          {f.name}
        </List.Item>
      ))}

      {percent !== null && <ProgressBar percent={percent} text />}
    </List>
  );
}
```
