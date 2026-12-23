---
skill: ant-design-x
title: FileCard
category: 输入与附件
names: [FileCard]
summary: 以卡片展示单个文件的名称、类型与大小，用于上传结果与生成产物
---

# `FileCard`

> Ant Design X（ant-design-x）· 分类：输入与附件
> 返回目录：[index.md](../index.md)

## 用途
把「一个文件」显示成带图标、文件名、大小与类型说明的卡片。
它只负责呈现与点击，不含上传逻辑，也不承载列表管理。
用在上传完成后回显、助手生成的产物清单、消息里引用的附件。

## 何时使用 / 何时不用
- 用：一条消息里附带 1~3 个文件，需要显示名称与体积。
- 用：助手生成报告、图片、表格后给出可下载产物。
- 用：需要在卡片上点一下做预览或下载。
- 不用：多个待选文件的上传区用 `Attachments`，那里才有进度与删除。
- 不用：需要分组层级时用 `Folder`，`FileCard` 没有树结构。
- 不用：需要用卡片内嵌表单编辑元数据，自研表单面板更合适。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `name` | 文件名，决定展示文案 | 过长要省略中段，保留扩展名 |
| `size` | 字节数 | 组件自行格式化，不要预先拼成 `1MB` 字符串 |
| `type` | MIME 或扩展名，决定图标与类型描述 | 拿不到时传 `undefined`，不要传空串 |
| `onClick` | 点击卡片的回调 | 预览与下载分开时不要都挂在这里 |
| `className` / `style` | 外层样式 | 宽度由父容器控制，别写死固定 px |

## 使用规范
1. 放在 `XProvider` 子树内，卡片圆角与描边走主题 token，不覆盖 `ant-*` class。
2. `size` 传原始字节数，格式化交给组件；混用 `MB` 字符串会导致显示错误。
3. 下载链接必须是带鉴权、有时效的地址，不要把长期有效的对象存储裸链暴露在页面上。
4. 生成产物的下载地址可能过期，点击前重新换取签名 URL，失败时提示重新生成。
5. 卡片列表用文件 id 作 `key`，不要用文件下标，重新生成后顺序会变。
6. 同一消息里超过 5 个文件时收成折叠列表，卡片全铺会挤掉正文。
7. 点击区域必须是整张卡片可聚焦的按钮语义，键盘可用且有可读文案。
8. 不要用 `FileCard` 承载可编辑表单或复杂操作区，它定位是只读展示。

## 反例
```tsx
// 错误：size 传了字符串，key 用下标，下载链接永不过期
{files.map((f, i) => (
  <FileCard key={i} name={f.name} size={`${f.mb}MB`} onClick={() => (location.href = f.rawUrl)} />
))}
```

## 示例
```tsx
import { FileCard } from '@ant-design/x';

type Artifact = { id: string; name: string; byte: number; mime: string };

export function ArtifactList({ items }: { items: Artifact[] }) {
  const download = async (item: Artifact) => {
    // 每次点击换取短期签名地址，避免裸链泄露
    const res = await fetch(`/api/files/${item.id}/signed-url`);
    if (!res.ok) {
      window.alert('文件地址已失效，请重新生成');
      return;
    }
    const { url } = (await res.json()) as { url: string };
    window.open(url, '_blank', 'noopener');
  };

  return (
    <div role="list">
      {items.map((item) => (
        <div role="listitem" key={item.id}>
          <FileCard name={item.name} size={item.byte} type={item.mime} onClick={() => download(item)} />
        </div>
      ))}
    </div>
  );
}
```
