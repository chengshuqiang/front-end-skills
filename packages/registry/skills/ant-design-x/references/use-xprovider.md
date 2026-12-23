---
skill: ant-design-x
title: useXProvider
category: 全局与 hooks
names: [useXProvider]
summary: 读取 XProvider 下发的主题与语言配置，供自定义包裹组件复用同一套样式
---

# `useXProvider`

> Ant Design X（ant-design-x）· 分类：全局与 hooks
> 返回目录：[index.md](../index.md)

## 用途
在自定义组件里拿到当前 `XProvider` 下发的配置，让自研的消息卡片、工具栏与官方组件风格一致。
它只读取上下文，不修改、不持久化任何配置。
典型用在包装组件：按钮间距、次要文字色、语言文案都从这里取。

## 何时使用 / 何时不用
- 用：自研组件需要和 X 组件共用主色、圆角、字号。
- 用：需要读取当前语言包，输出与内置文案一致的提示。
- 用：写通用包装组件（如统一的消息工具栏），不想把 theme 层层传递。
- 不用：普通业务组件直接用 antd 的 token 能力即可，不必读这里的配置。
- 不用：不要用它存业务状态或会话数据，它只是配置快照。
- 不用：不要用它替代 `XProvider`，自定义组件仍要渲染在 Provider 子树内。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `useXProvider()` | 无参调用，返回当前 Provider 的配置 | 必须在 `XProvider` 子树内调用 |
| 主题字段 | 返回对象含主题相关配置（token 等） | 具体字段名以安装版本为准 |
| 语言字段 | 返回当前语言包，用于取内置文案 | 与 `XProvider` 的 `locale` 同源 |
| 前缀方法 | 可能提供样式前缀拼接能力 | 是否暴露以安装版本为准 |
| 无 Provider 时 | 返回默认配置或空值，不会报错 | 所以「拿不到值」往往是没包 Provider |

## 使用规范
1. 只能在 `XProvider` 子树内调用，否则拿到的是默认值，表现为主题「不生效」。
2. 返回值只用于渲染样式与文案，不要在 effect 里据此发请求。
3. 取到的 token 可能随主题切换变化，样式计算放渲染期或用 `useMemo`，别缓存到模块级变量。
4. 颜色值不要二次硬编码，取不到时回退到 antd token，而不是写死十六进制。
5. 语言包里的文案可能带占位符，使用前按官方键名取，不要自己拼英文。
6. 不要修改返回对象，它是共享引用，改动会影响同树的其他组件。
7. 单测渲染自研组件时要补一层 `XProvider`，否则断言的基础样式与线上不同。

## 反例
```tsx
// 错误：在模块顶层调用 hook，且据此请求用户配置
const { theme } = useXProvider();
fetch(`/api/theme?token=${theme?.colorPrimary}`);
```

## 示例
```tsx
import { useXProvider } from '@ant-design/x';
import { useMemo, type ReactNode } from 'react';

export function MessageToolbar({ children }: { children: ReactNode }) {
  const { theme, locale } = useXProvider() as {
    theme?: { token?: { colorTextSecondary?: string; borderRadius?: number } };
    locale?: Record<string, string>;
  };

  const style = useMemo(
    () => ({
      color: theme?.token?.colorTextSecondary ?? 'rgba(0, 0, 0, 0.65)', // 取不到时回退
      borderRadius: theme?.token?.borderRadius ?? 8,
      display: 'flex',
      gap: 4,
    }),
    [theme?.token?.borderRadius, theme?.token?.colorTextSecondary],
  );

  return (
    <div role="toolbar" aria-label={locale?.copy ?? '消息操作'} style={style}>
      {children}
    </div>
  );
}
```
