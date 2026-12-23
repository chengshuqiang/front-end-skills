---
skill: antd-mobile
title: Avatar
category: 数据展示
names: [Avatar]
summary: 用户头像展示，src 配合 fallback 兜底，fit 控制裁切方式
---

# `Avatar`

> 返回目录：[index.md](../index.md)

## 用途
展示用户头像、群组图标，并在图片加载失败时显示兜底图（默认的占位头像）。它统一了头像的圆形裁切、尺寸与兜底逻辑，避免用原生 `<img>` 出现「裂图 + 变形」。移动端常见于个人中心、评论列表、消息会话头、通讯录。

## 何时使用 / 何时不用
- 用：任何需要展示用户头像的位置，尤其是头像 URL 可能为空的场景。
- 用：需要固定尺寸（32/48/64）的方形或圆形头像，`fit="cover"` 保证不变形。
- 用：群聊、企业标识等图片头像，同样需要兜底。
- 不用：需要展示纯文字头像（首字母圆牌），用 `Avatar` 内置兜底或自绘文字容器。
- 不用：展示商品图、活动图（非用户身份），改用 `Image`，语义与裁切策略不同。
- 不用：用 `<img>` 手写头像，会缺少兜底与圆角裁切，长列表里裂图率很高。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `src` | 头像图片地址 | 可能为空，必须配 `fallback` |
| `fallback` | 加载失败或无图时的兜底地址/节点 | 不配会出现空白方块 |
| `fit` | `contain` / `cover` / `fill` / `none` / `scale-down` | 头像统一 `cover`，避免拉伸变形 |
| `onError` | 加载失败回调 | 需要上报坏图时使用，不要在这里改业务状态 |
| `style` | 尺寸与圆角 | 用 `width`/`height` 控制尺寸，保持宽高相等 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则头像圆角与默认兜底图样式不生效。
2. `src` 为空字符串或 `null` 时组件走兜底逻辑，业务侧不要自己 `src={user.avatar || ''}` 生成空地址请求。
3. 头像尺寸必须宽高相等并用偶数（32/40/48），奇数尺寸在高分屏上会出现 1px 模糊与边缘锯齿。
4. 长列表里的头像同样需要懒加载，`Avatar` 依赖 `Image` 能力时行为以安装版本为准；列表超过 100 行建议先压缩头像图（服务端出 `?w=80` 规格）。
5. 不要在 `Avatar` 外用 `border-radius: 50%` 二次裁切，内部已有圆角，双层裁切会出现白边。
6. 头像加载失败要上报，但禁止在 `onError` 里触发重新渲染循环（每次都换 URL 会导致无限请求）。
7. 可点击头像（进入个人主页）要包一层按钮语义，点击区域不小于 44×44px。

## 反例
```tsx
// 错误：没有兜底，头像地址 404 时显示裂图；宽高不等导致拉伸
<img src={user.avatar} style={{ width: 40 }} />
```

## 示例
```tsx
import { Avatar, List } from 'antd-mobile';

interface Member { id: string; name: string; avatar?: string; dept: string }

const FALLBACK = 'https://cdn.example.com/avatar-default.png';

export function MemberList({ members }: { members: Member[] }) {
  return (
    <List header="团队成员">
      {members.map((m) => (
        <List.Item
          key={m.id}
          description={m.dept}
          prefix={
            // 宽高相等 + cover 裁切 + 兜底图
            <Avatar
              src={m.avatar}
              fallback={FALLBACK}
              fit="cover"
              style={{ width: 40, height: 40, borderRadius: 20 }}
            />
          }
          arrow
        >
          {m.name}
        </List.Item>
      ))}
    </List>
  );
}
```
