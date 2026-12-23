---
skill: antd-mobile
title: ConfigProvider
category: 通用
names: [ConfigProvider]
summary: 根节点统一注入语言包与主题 CSS 变量，全站只包一层
---

# `ConfigProvider`

> 返回目录：[index.md](../index.md)

## 用途
在应用根节点统一注入语言包（`locale`）与主题变量（`theme`），让所有组件共享同一套文案与视觉规范。它解决两件事：组件内置文案（确认 / 取消 / 无数据等）的语言问题，以及品牌色、圆角、字号只需改一处就能全站生效的问题。主题通过 `--adm-*` CSS 变量下发，不需要覆盖组件内部类名。

## 何时使用 / 何时不用
- 用：应用入口（`main.tsx` / `App.tsx`）包裹整个路由树，一次性设置 `locale` 与 `theme`。
- 用：需要把产品品牌色替换成设计稿主色时，覆盖 `--adm-color-primary`，而不是改每个组件的 `color`。
- 用：需要跟随系统暗色时，切换 `theme` 里的暗色相关变量（如 `--adm-color-background`）。
- 不用：在单个页面或单个弹层里再包一层 `ConfigProvider` 改局部主题，会造成同一屏两套视觉，且弹层往往渲染在 `body` 上取不到局部变量。
- 不用：用 `ConfigProvider` 做布局容器或传业务数据，它不承担布局职责。
- 不用：给桌面端 `antd` 的 `ConfigProvider` 混用同一份主题配置，两套 token 体系不通用。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `locale` | 语言包，如 `import zhCN from 'antd-mobile/es/locales/zh-CN'` | 不传时为英文；需与桌面端 `antd` 的语言包分别引入 |
| `theme` | CSS 变量对象，如 `{ '--adm-color-primary': '#1677ff' }` | 只写变量名，不要写选择器；变量清单以安装版本为准 |
| `children` | 被包裹的组件树 | 必须是单层根，不要嵌套多个实例 |

## 使用规范
1. 入口先引入 `import 'antd-mobile/es/global'`，再引入自定义 reset 样式，最后渲染 `ConfigProvider`；顺序颠倒会让全局变量被 reset 覆盖。
2. 主题只通过 `--adm-*` 变量覆盖，禁止写 `.adm-button`、`.adm-list-item` 这类内部类名，内部结构随版本变化。
3. 命令式 API（`Toast.show`、`Dialog.confirm`、`ActionSheet.show`）渲染在 `body` 下的独立容器，取不到页面局部上下文，因此主题与语言必须配置在根节点这一层。
4. 主题变量集中在单独的 `theme.ts` 里维护，页面内不要再散落 `style={{ color: '#1677ff' }}`。
5. 需要动态换肤时重渲染根节点即可，但不要在滚动过程中切换，避免大量组件重排造成卡顿。
6. 语言包影响日期类组件的周起始日与按钮文案，切换语言后要检查 `Calendar`、`DatePicker` 的显示。
7. 安全区变量（`env(safe-area-inset-bottom)`）不属于 `ConfigProvider`，仍需在固定底栏自行声明。

## 反例
```tsx
// 错误：页面内再包一层改局部主题，弹层渲染到 body 后取不到变量，且与全局冲突
<ConfigProvider theme={{ '--adm-color-primary': '#ff0000' }}>
  <MyPage />
</ConfigProvider>
```

## 示例
```tsx
// 入口文件：全局样式 + 语言 + 主题变量，一次性配置
import 'antd-mobile/es/global';
import { ConfigProvider } from 'antd-mobile';
import zhCN from 'antd-mobile/es/locales/zh-CN';
import { App } from './App';

const theme = {
  '--adm-color-primary': '#1677ff',
  '--adm-color-success': '#00b578',
  '--adm-font-size-main': '15px',
  '--adm-radius-m': '10px',
};

export function Root() {
  return (
    <ConfigProvider locale={zhCN} theme={theme}>
      <App />
    </ConfigProvider>
  );
}
```
