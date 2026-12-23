---
skill: ant-design-x
title: XProvider
category: 全局与 hooks
names: [XProvider]
summary: 全应用唯一的配置入口，统一下发主题 token、语言包与组件默认配置
---

# `XProvider`

> Ant Design X（ant-design-x）· 分类：全局与 hooks
> 返回目录：[index.md](../index.md)

## 用途
把主题、语言与组件的默认配置统一注给下层所有 X 组件，避免逐页传 props。
它只提供配置上下文，不渲染任何可见元素。
位置在应用根部，与 antd 的 `ConfigProvider` 并列使用。

## 何时使用 / 何时不用
- 用：应用只有一个主题体系，需要统一主色、圆角、字体。
- 用：需要多语言，把语言包一次下发。
- 用：多个页面重复传同样的组件默认值（例如 `Bubble` 的 `variant`）。
- 不用：惰性微调单个组件样式时直接传该组件的 props 或 `className`。
- 不用：不同区域需要不同主题时用嵌套实例，但不要每页都包一层。
- 不用：不要用全局 CSS 覆盖 `ant-*` 内部 class 来改样式，token 已能覆盖绝大多数场景。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `theme` | `{ token, components, algorithm }` | 只改 token 与组件级 token，别去覆盖内部 class |
| `locale` | 语言包，控制内置文案（复制、停止等） | 与 antd `ConfigProvider` 的 `locale` 保持一致 |
| `children` | 应用根节点 | 全应用只包一次，放在路由容器外层 |
| 组件默认配置 | 统一给多个 X 组件下发默认 props | 键名与层级以安装版本为准 |
| 与 `ConfigProvider` 关系 | 并列使用，互不替代 | 通常 `ConfigProvider` 在外、`XProvider` 在内 |

## 使用规范
1. 全应用只保留一个实例，页面级重复包裹会导致主题分叉与文案语言不一致。
2. 主题只用 `theme.token` 与 `theme.components`，禁止全局覆盖 `ant-*` 内部选择器。
3. `darkAlgorithm` 之类算法切换时，代码块与 `Mermaid` 的高亮主题要同步换，否则对比度不足。
4. `locale` 必须与 `ConfigProvider` 同步，避免 antd 组件中文、X 组件英文混排。
5. 主题对象用模块模块级常量或 `useMemo` 稳定引用，每次渲染新建对象会触发全树重算。
6. 组件默认配置里不要塞业务状态（当前会话、当前模型），只放纯展示默认值。
7. 测试环境渲染组件也要包一层，否则样式断言与生产不一致。

## 反例
```tsx
// 错误：每页各包一层，且主题对象在渲染中新建
export function Page() {
  return (
    <XProvider theme={{ token: { colorPrimary: '#1677ff' } }}>
      <Chat />
    </XProvider>
  );
}
```

## 示例
```tsx
import { XProvider } from '@ant-design/x';
import { ConfigProvider, theme as antdTheme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import type { ReactNode } from 'react';

// 主题对象放在模块级，保证引用稳定
const xTheme = {
  token: { colorPrimary: '#1677ff', borderRadius: 8 },
  components: { Bubble: { contentBg: '#f5f7fa' } },
};

export function AppRoot({ dark, children }: { dark: boolean; children: ReactNode }) {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{ algorithm: dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm }}
    >
      <XProvider
        locale={zhCN}
        theme={{ ...xTheme, algorithm: dark ? [antdTheme.darkAlgorithm] : undefined }}
      >
        {children}
      </XProvider>
    </ConfigProvider>
  );
}
```
