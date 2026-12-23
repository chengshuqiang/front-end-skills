---
skill: ant-design-x
title: Attachments
category: 输入与附件
names: [Attachments]
summary: 输入框上方的待发送附件区，负责选择、预览、移除文件与呈现上传进度
---

# `Attachments`

> Ant Design X（ant-design-x）· 分类：输入与附件
> 返回目录：[index.md](../index.md)

## 用途
提问时随消息一起发出去的文件放在这里：图片预览、文件名、上传进度、删除按钮。
它只渲染附件列表并把用户动作抛给页面，真正的上传实现由 `upload` 接管。
位置在 `Sender` 上方或内部，属于发送前的受控状态，不进入消息数组。

## 何时使用 / 何时不用
- 用：需要让用户附带图片、PDF、代码文件后再提问。
- 用：上传中要显示进度条、失败要能单独重试或移除。
- 用：一次发送多个附件，需要横向滚动或换行排列。
- 不用：只是展示历史消息里已发送的附件，用 `FileCard` 或气泡内组件。
- 不用：上传对象是知识库目录结构时用 `Folder`，`Attachments` 不管层级。
- 不用：需要拖拽上传整页区域时自研拖拽层，`Attachments` 只负责列表展示。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | 附件数组，项含 `uid`、`name`、`size`、`type`、`url`/`thumbUrl`、`status` | 受控，`uid` 必须唯一且稳定 |
| `status`（item） | `'uploading'` / `'done'` / `'error'` | 由页面在 `upload` 回调里推进 |
| `upload` | 接管上传的函数或配置，需自行提交并回传进度 | 传法随版本变化，以安装版本为准 |
| `placeholder` | `{ icon, title, description }`，用来说明允许的类型与大小 | 文案要写清上限，别只说「上传文件」 |
| `beforeUpload` | 入列前校验，返回 `false` 阻止加入 | 大小、MIME、数量都在这里拦 |
| `onRemove` | 移除某一项，入参为该附件 | 同时要中断该文件的上传请求 |
| `overflow` | `'scrollX'` / `'scrollY'` / `'wrap'` | 多附件用 `scrollX`，移动端更稳 |
| `disabled` | 生成中或不可发送时禁用选择 | 与 `Sender` 的 `disabled` 保持一致 |

## 使用规范
1. 必须包在 `XProvider` 内，图片圆角与尺寸走 `theme.token`，不写死 px。
2. `items` 由页面 `useState` 持有，组件内不缓存副本；`Sender` 提交成功后统一清空。
3. 上传失败要把该项 `status` 置为 `'error'` 或直接从 `items` 移除，并给出可读提示。
4. `beforeUpload` 里做类型、单文件大小、总数量三重校验，不要等到点击发送才报错。
5. 消息体只提交附件 id 或服务端 url，绝不把 `File` 对象、base64 原串塞进 `message`。
6. 图片项优先使用服务端返回的 `thumbUrl`，原图仅在预览时加载，避免大图占内存。
7. `onRemove` 与组件卸载都要 `abort` 对应上传请求，否则会出现幽灵进度。
8. 删除按钮、预览按钮需要 `aria-label`，纯图标不可只靠颜色区分状态。

## 反例
```tsx
// 错误：item 无稳定 uid，失败项留在列表里，且把 File 直接拼进消息
const [items, setItems] = useState(files.map((f) => ({ name: f.name, file: f })));
onSubmit={(text) => onRequest({ message: `${text}\n${items.map((i) => i.file).join(',')}` })}
```

## 示例
```tsx
import { Attachments } from '@ant-design/x';
import { useState } from 'react';

type AttachmentItem = { uid: string; name: string; size: number; type: string; status: 'uploading' | 'done' | 'error' };

export function ChatAttachments() {
  const [items, setItems] = useState<AttachmentItem[]>([]);

  return (
    <Attachments
      items={items}
      overflow="scrollX"
      placeholder={{ title: '上传附件', description: '支持 PNG、PDF，单文件不超过 10MB' }}
      beforeUpload={(file) => {
        if (file.size > 10 * 1024 * 1024) window.alert(`${file.name} 超过 10MB，已跳过`);
        return file.size <= 10 * 1024 * 1024; // 校验失败不入列
      }}
      upload={async (file) => {
        const uid = `${file.name}-${file.lastModified}`;
        setItems((prev) => [...prev, { uid, name: file.name, size: file.size, type: file.type, status: 'uploading' }]);
        const form = new FormData();
        form.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: form });
        // 失败标记为 error，由用户重试或移除
        setItems((prev) => prev.map((it) => (it.uid === uid ? { ...it, status: res.ok ? 'done' : 'error' } : it)));
        return false;
      }}
      onRemove={(item) => setItems((prev) => prev.filter((it) => it.uid !== item.uid))}
    />
  );
}
```
