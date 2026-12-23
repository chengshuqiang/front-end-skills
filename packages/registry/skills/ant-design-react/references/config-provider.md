---
skill: ant-design-react
title: ConfigProvider
category: 通用与布局
names: [ConfigProvider]
summary: 全局配置容器，集中设置语言、主题算法与 token、组件尺寸与弹层挂载容器
---

# `ConfigProvider`

> 返回目录：[index.md](../index.md)

## 用途
在应用根部统一指定语言包、主题算法与设计 token、组件默认尺寸、弹层挂载节点。视觉上不渲染任何元素，但决定全站组件的外观与文案语言。

## 何时使用 / 何时不用
- 用：需要中文语言包（日期、分页、空态文案）。
- 用：需要定制主题 token 或深浅色切换。
- 用：需要统一组件尺寸（`componentSize`）。
- 不用：只调单个组件的样式 → 直接传该组件的 `style`/`styles`。
- 不用：只想解决提示上下文 → 用 `App` 包裹即可。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `locale` | 语言包，如 `zhCN` | 必须从 `antd/locale/zh_CN` 引入 |
| `theme` | `{ algorithm, token, components }` | `theme.darkAlgorithm` 切深色 |
| `componentSize` | `small` / `middle` / `large` | 影响所有组件的默认尺寸 |
| `getPopupContainer` | 弹层挂载节点函数 | 表格/抽屉内弹层错位时必配 |
| `renderEmpty` | 自定义空态渲染 | 统一 `Table`/`List` 的空态 |
| `direction` | `ltr` / `rtl` | RTL 语言时使用 |

## 使用规范
1. 具名导入 `import { ConfigProvider } from 'antd'`，语言包从 `antd/locale/zh_CN` 引入并配 dayjs locale。
2. 全局只包一层：嵌套多层 `ConfigProvider` 会让后层的 token 覆盖前层，排查困难。
3. 主题定制用 `theme.token`，不要在组件上逐个写 `style` 覆盖，否则换成深色主题会全线失配。
4. 表格、抽屉等滚动容器里的下拉错位时，用 `getPopupContainer={(node) => node.parentElement!}` 挂到容器内。
5. `componentSize` 会改变全站控件高度，切换后要检查表格行高与按钮对齐。
6. `ConfigProvider` 与 `App` 的顺序是 `ConfigProvider` 在外、`App` 在内，否则提示不跟随主题。

## 反例
```tsx
// 错误：只配了 locale 没配 dayjs 语言，日期面板仍是英文；每层路由都包一个 ConfigProvider
<ConfigProvider locale={zhCN}><Page /></ConfigProvider>
```

## 示例
```tsx
import { App as AntdApp, ConfigProvider, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';

dayjs.locale('zh-cn');

export function Root({ dark, children }: { dark: boolean; children: React.ReactNode }) {
  return (
    <ConfigProvider
      locale={zhCN}
      componentSize="middle"
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: { colorPrimary: '#1677ff', borderRadius: 6 },
      }}
    >
      <AntdApp>{children}</AntdApp>
    </ConfigProvider>
  );
}
```
