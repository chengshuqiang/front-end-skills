---
skill: ant-design-react
title: Watermark
category: 通用与布局
names: [Watermark]
summary: 给内容区域叠加平铺水印，用于敏感数据防截图外泄与内部资料标注
---

# `Watermark`

> 返回目录：[index.md](../index.md)

## 用途
在内容区域平铺一层半透明文字或图片水印，例如「内部资料 张三 2025-06-01」。视觉上是斜向重复的浅色文字，覆盖在内容之上且不拦截鼠标操作。

## 何时使用 / 何时不用
- 用：页面包含敏感数据，需要追责与防截图外传。
- 用：内部系统需要标注使用者身份与时间。
- 用：需要图片水印（`image`）。
- 不用：只是展示版权声明 → 用页脚文字。
- 不用：需要防复制/防下载 → 水印做不到，需要服务端脱敏。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `content` | 文字或字符串数组（多行） | 数组每项一行，建议 2~3 行 |
| `image` | 图片水印地址 | 与 `content` 二选一 |
| `font` | `{ color, fontSize, fontWeight }` | 颜色要淡，不能影响阅读 |
| `gap` | `[水平, 垂直]` 间距 | 默认 `[100, 100]`，密度过高会糊 |
| `rotate` | 旋转角度 | 默认 `-22` 度 |
| `zIndex` | 层级 | 默认 `9`，需高于内容但低于弹层 |

## 使用规范
1. 具名导入 `import { Watermark } from 'antd'`，包裹需要保护的内容区域，而不是整页 `body`。
2. 水印是前端遮罩，不能替代权限控制与脱敏，敏感字段仍要在服务端裁剪。
3. `zIndex` 要低于 `Modal`/`Dropdown` 等浮层（浮层默认 1000+），否则会盖住弹窗。
4. 内容区滚动时水印会随容器重绘，不要在滚动容器外单独包一层导致水印被裁切。
5. 水印文案包含用户信息时要脱敏（手机号中间四位），避免自己造成信息泄露。
6. 打印/导出时水印默认不生效，需要防外传的场景要配合文档水印服务。

## 反例
```tsx
// 错误：给整页 body 包水印导致弹窗被覆盖；文案里带完整手机号
<Watermark content={`${user.phone} 内部资料`}><Modal open>...</Modal></Watermark>
```

## 示例
```tsx
import { Watermark } from 'antd';

export function ProtectedPanel({ user, children }: { user: { name: string; phone: string }; children: React.ReactNode }) {
  const masked = user.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  return (
    <Watermark
      content={[`${user.name} ${masked}`, '内部资料 禁止外传']}
      font={{ color: 'rgba(0,0,0,0.08)', fontSize: 14 }}
      gap={[120, 120]}
      rotate={-22}
      zIndex={9}
    >
      {children}
    </Watermark>
  );
}
```
