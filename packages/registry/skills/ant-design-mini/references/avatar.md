---
skill: ant-design-mini
title: Avatar
category: 数据展示
names: [Avatar]
summary: 用户头像组件，src 失败时提供文案或默认图兜底，不要用 image 手写裁剪
---

# `Avatar`

> Ant Design Mini（ant-design-mini）· 分类：数据展示
> 返回目录：[index.md](../index.md)

## 用途

展示用户或组织头像的统一形态：圆形/方形裁切、固定尺寸档位、加载失败兜底。头像 URL 经常为空或失效，兜底能力是它相对裸 `image` 的主要价值。

## 何时使用 / 何时不用

**用**
- 个人中心、评论区、消息列表里的用户头像。
- 组织/门店 Logo 需要统一裁切为圆形。
- 头像 URL 可能为空，需要展示姓名首字或默认图。

**不用**
- 商品主图、内容配图：用 `image` 并按需设置 `mode`。
- 图标类小图形：改用 `Icon`。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `src` | 头像图片地址 | 为空时走兜底内容 |
| `size` | `x-small` / `small` / `medium` / `large` | 档位以安装版本为准 |
| `onTap` | 点击回调 | 头像通常不可点，谨慎绑定 |
| 默认插槽 | 兜底内容（文字/图标） | 兜底文案取姓名首字 |
| `custom-class` | 业务类名 | 需 `styleIsolation: 'apply-shared'` |

## 使用规范

1. `usingComponents` 写 `"ant-avatar": "antd-mini/es/Avatar/index"`，列表里复用时随页面分包引入。
2. `src` 必须做空值处理：接口返回 `null`/`''` 时可能渲染成空白圆圈，需在 `data` 层先转成兜底。
3. 头像图由服务端裁剪（如 120x120），前端传原图会让列表滚动明显掉帧。
4. 兜底文案取姓名首字（中文取最后 1 字，英文取首字母），字号需用 `custom-class` 固定，两端字体渲染不同。
5. 尺寸统一用档位而不是自定义像素，列表中混用会破坏行高节奏。
6. `onTap` 不要绑在头像上做跳转：点击区太小且与行点击冲突；URL 带鉴权参数会过期，加载失败要回退默认头像；方形头像需显式设置圆角。

## 反例

```xml
<!-- 错误：用 image 手写头像，src 为空时留下空白洞，也没有兜底 -->
<image src="{{user.avatar}}" class="avatar" />
```

```xml
<!-- 错误：直接把可能为 null 的字段传给 src，部分机型渲染为空白方块 -->
<ant-avatar src="{{user.avatar}}" />
```

## 示例

```xml
<!-- pages/mine/index.axml -->
<view class="profile">
  <ant-avatar src="{{avatar}}" size="large">
    <text class="fallback">{{avatarFallback}}</text>
  </ant-avatar>
  <text class="name">{{nickname}}</text>
</view>
```

```js
// pages/mine/index.js：空值与失败统一走兜底
Page({
  data: { avatar: '', avatarFallback: '', nickname: '' },
  async onLoad() {
    const res = await my.request({ url: '/api/user/profile' });
    const { avatar, nickname } = res.data;
    this.setData({
      avatar: avatar || '',
      nickname: nickname || '未登录',
      // 中文取最后一字，英文取首字母
      avatarFallback: nickname
        ? (/[\u4e00-\u9fa5]/.test(nickname) ? nickname.slice(-1) : nickname[0].toUpperCase())
        : '?',
    });
  },
});
```
