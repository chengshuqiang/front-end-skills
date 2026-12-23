---
skill: ant-design-react
title: QRCode
category: 数据展示
names: [QRCode]
summary: 二维码生成组件，用于分享链接、小程序跳转与扫码登录等扫码场景
---

# `QRCode`

> 返回目录：[index.md](../index.md)

## 用途
把一段文本或链接渲染成二维码，例如分享链接、小程序码、扫码登录。视觉上是白底方形点阵，中间可嵌 logo，支持过期与加载状态。

## 何时使用 / 何时不用
- 用：需要让用户用手机扫码打开链接。
- 用：扫码登录需要定时失效与刷新。
- 用：需要下载二维码图片。
- 不用：需要展示条形码或二维码以外编码 → 用第三方库。
- 不用：链接需要点击而不是扫 → 用 `Typography.Link`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` | 编码内容 | 内容越长点阵越密，建议 < 300 字符 |
| `size` | 尺寸（px） | 默认 `160`，扫码距离远时放大 |
| `icon` | 中心 logo 地址 | 会遮挡点阵，需提高容错等级 |
| `errorLevel` | `L` / `M` / `Q` / `H` | 带 logo 时用 `H` |
| `status` | `active` / `expired` / `loading` | `expired` 时可配 `onRefresh` 刷新 |
| `bordered` | 是否带白色边框底 | 深色背景上必须保留白底，否则扫不出 |

## 使用规范
1. 具名导入 `import { QRCode } from 'antd'`，不要为了二维码引入整包组件。
2. `icon` 会遮挡点阵，必须把 `errorLevel` 提到 `H`，否则手机上容易扫不出来。
3. logo 尺寸控制在二维码的 1/5 以内，过大直接破坏可识别性。
4. 深色主题下保持 `bordered`（白底）或给容器白色背景，反色二维码识别率很低。
5. 扫码登录的场景要给 `status="expired"` + `onRefresh`，不要让过期码一直显示。
6. `value` 里的链接要经过校验，避免把用户可控内容直接编码成二维码做钓鱼跳转。

## 反例
```tsx
// 错误：带 logo 却用默认容错等级 L；深色背景下关掉白底，扫码识别失败
<QRCode value={url} icon="/logo.png" bordered={false} />
```

## 示例
```tsx
import { QRCode, Space } from 'antd';

export function ShareQrCode({ url, expired, onRefresh }: {
  url: string;
  expired: boolean;
  onRefresh: () => void;
}) {
  return (
    <Space direction="vertical" align="center">
      <QRCode
        value={url}
        size={180}
        icon="/logo.png"
        errorLevel="H"
        status={expired ? 'expired' : 'active'}
        onRefresh={onRefresh}
      />
      <span>{expired ? '二维码已过期，点击刷新' : '扫码在手机端打开'}</span>
    </Space>
  );
}
```
