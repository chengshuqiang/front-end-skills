---
skill: ant-design-react
title: theme.useToken()
category: hooks / 实例 API / 图标
names: [theme.useToken()]
summary: 读取当前主题 token 与算法信息，用变量写内联样式实现深浅色自动适配
---

# `theme.useToken()`

> 返回目录：[index.md](../index.md)

## 用途
在 JS 里读取当前主题的设计 token（颜色、圆角、间距、字号）与哈希信息，用变量替代写死的颜色值。视觉上不渲染元素，但让自定义样式跟随主题算法自动切换。

## 何时使用 / 何时不用
- 用：需要给自定义 DOM 写颜色、圆角、间距时。
- 用：需要在 canvas/图表里使用主题色。
- 用：需要判断当前是深色还是浅色算法。
- 不用：能用 antd 组件的 `type`/`status` 表达 → 不要自己取色。
- 不用：只是覆盖单个组件样式 → 用该组件的 `styles` 属性。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `theme.useToken()` | 返回 `{ token, hashId, theme }` | 必须在 `ConfigProvider` 子树内 |
| `token.colorPrimary` | 主色 | 语义色优先，不要用色板序号 |
| `token.colorError/Warning/Success` | 语义色 | 与 `Text type` 一一对应 |
| `token.colorBgContainer` | 容器背景色 | 深浅色主题下自动切换 |
| `token.borderRadius` | 圆角 | 与全局主题保持一致 |
| `theme` 字段 | 当前算法信息 | 用于判断是否深色算法 |

## 使用规范
1. 具名导入 `import { theme } from 'antd'`，解构 `const { token } = theme.useToken()`。
2. 不要解构后只在渲染期拼字符串：需要 CSS 变量时可用 `token.xxx` 直接作为内联样式值。
3. 语义色用 `colorError` 等语义 token，`red6` 这类色板值不随主题适配深浅色。
4. 图表库需要具体色值时从这里取，并监听 token 变化重绘，否则切换主题后图表仍是旧色。
5. 布局间距用 `marginXS/marginSM` 等 token，避免全站出现 5/6/8/12 混杂间距。
6. hook 只能在组件内调用；工具函数里需要 token 时通过参数传入。

## 反例
```tsx
// 错误：写死 #fff 背景与 #ff4d4f 错误色，切到深色主题后刺眼且对比度不足
<div style={{ background: '#fff', color: '#ff4d4f' }}>{msg}</div>
```

## 示例
```tsx
import { theme } from 'antd';

export function StatusPanel({ error }: { error?: string }) {
  const { token } = theme.useToken();
  return (
    <div
      style={{
        padding: token.paddingSM,
        borderRadius: token.borderRadius,
        background: error ? token.colorErrorBg : token.colorFillTertiary,
        border: `1px solid ${error ? token.colorErrorBorder : token.colorBorderSecondary}`,
        color: error ? token.colorErrorText : token.colorTextSecondary,
      }}
    >
      {error || '一切正常'}
    </div>
  );
}
```
