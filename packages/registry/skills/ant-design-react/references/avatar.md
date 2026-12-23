---
skill: ant-design-react
title: Avatar
category: 数据展示
names: [Avatar, Avatar.Group]
summary: 用户或实体的头像展示，支持图片、文字、图标与群组堆叠
---

# `Avatar` / `Avatar.Group`

> 返回目录：[index.md](../index.md)

## 用途
展示用户或实体的形象标识，例如评论者、协作者、租户 logo。视觉上是圆形或方形小图，图片缺失时退化为首字或图标，多个头像可堆叠成群组。

## 何时使用 / 何时不用
- 用：需要标识「谁」在操作（列表、评论、审批流）。
- 用：需要头像堆叠表示参与者（`Avatar.Group`）。
- 用：图片可能缺失，需要文字兜底。
- 不用：需要展示大尺寸品牌图 → 用 `Image`。
- 不用：需要未读提醒 → 用 `Badge` 包裹 `Avatar`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `src` | 图片地址 | 失败时走 `onError` 或退化文字 |
| `size` | `small` / `default` / `large` / 数字 | 数字单位 px，列表内统一用同一档 |
| `shape` | `circle` / `square` | 组织/项目可用 `square` |
| `icon` | 无图时的图标节点 | 与 `children` 文字二选一 |
| `Avatar.Group` 的 `max` | 最多显示几个 | 超出部分折叠为 `+N` |
| `srcSet` | 多分辨率图片 | 用于高清屏适配 |

## 使用规范
1. 具名导入 `import { Avatar } from 'antd'`，群组用 `Avatar.Group` 属性访问。
2. 图片必须给 `alt`（用 `Avatar` 的 `alt` 或外层图片），否则读屏软件无法识别。
3. 加载失败要用 `onError={() => setFailed(true)}` 回退到文字首字，而不是留一块空白。
4. 文字兜底取昵称首字（中文取第一个字，英文取首字母大写），不要截两个字符导致溢出。
5. 同一列表内 `size` 必须一致，图片宽高比不同时要加 `objectFit: 'cover'` 避免拉伸。
6. 群组 `max` 后要提供鼠标悬浮的完整成员列表（`maxPopoverTrigger`），否则信息丢失。

## 反例
```tsx
// 错误：无 alt、无失败兜底，图片挂掉就留白；头像尺寸在同一列表里混用
<Avatar src={user.avatar} size={item.vip ? 'large' : 'small'} />
```

## 示例
```tsx
import { Avatar, AvatarProps } from 'antd';
import { useState } from 'react';

export function UserAvatar({ name, src, size = 32 }: { name: string; src?: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const showImg = Boolean(src) && !failed;
  return (
    <Avatar
      size={size}
      src={showImg ? src : undefined}
      alt={name}
      onError={() => {
        setFailed(true);
        return false;
      } as NonNullable<AvatarProps['onError']>}
      style={{ background: showImg ? undefined : '#1677ff', objectFit: 'cover' }}
    >
      {name.slice(0, 1)}
    </Avatar>
  );
}
```
