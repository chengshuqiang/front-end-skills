---
skill: antd-mobile
title: Icon
category: 通用
names: [Icon]
summary: 图标统一取自 antd-mobile-icons 包，按需具名导入后传给 icon 属性
---

# `Icon`

> 返回目录：[index.md](../index.md)

## 用途
为按钮、列表项、TabBar、NavBar 等提供统一的线性图标，保证全站图标风格一致、尺寸与颜色可继承。图标本身是独立 npm 包 `antd-mobile-icons` 里的 React 组件，不是 `antd-mobile` 主包导出的组件。图标通过 `color` 与 `fontSize` 控制外观，或直接继承父级颜色。

## 何时使用 / 何时不用
- 用：列表项左侧类别图标、按钮内图标、底部导航图标。
- 用：需要随主题色变化的图标，让 `color` 继承 `--adm-color-primary`。
- 用：图标按钮（只有图形），此时必须配 `aria-label` 或可见文案保证可访问性。
- 不用：用 emoji 当图标占位，不同系统渲染差异大且无法着色。
- 不用：从 `antd-mobile` 主包或深层路径取图标，路径不存在或随版本被移除。
- 不用：从桌面端 `antd` 的 `@ant-design/icons` 取图标与本站图标混排，线宽与视觉重心不一致。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| 组件来源 | `import { SearchOutline } from 'antd-mobile-icons'` | 图标名以安装版本为准，按需导入以利 tree shaking |
| `color` | 任意 CSS 颜色 | 不传时继承父级 `color`，优先交给 CSS 继承 |
| `fontSize` | 数值或带单位字符串 | 移动端常用 `16`/`20`/`24`，避免用 `em` 层层放大 |
| `onClick` | 点击回调 | 图标点击区域小于 44px，作为按钮时外层包 `Button` 或加 padding |
| `className` / `style` | 样式覆盖 | 只用来自定义尺寸与间距，不要改内部 `svg` 结构 |

## 使用规范
1. 图标必须显式安装 `antd-mobile-icons`，入口引入 `antd-mobile/es/global` 后图标才有统一基线对齐。
2. 按需具名导入，禁止 `import * as icons`，否则打包体积翻倍。
3. 可点击图标不要只依赖图形表达语义，配 `aria-label`，并把点击区域撑到 44×44px。
4. 图标颜色优先用 `currentColor` 继承，需要跟随主题时给父级设 `color: var(--adm-color-primary)`，不要逐个图标写死色值。
5. 图标与文字垂直对齐用父级 `flex` + `align-items: center`，不要用 `vertical-align` 微调。
6. 图标尺寸用偶数（16/20/24），奇数尺寸在部分安卓机型会出现 1px 模糊。
7. 长列表每个 `List.Item` 都带图标时，图标组件实例数量大，考虑用雪碧图或 `mask` 方案（超过 200 行时）。

## 反例
```tsx
// 错误：从主包取图标（不存在）；用 emoji 或纯字符占位代替图标；可点击但没有可访问名称
import { SearchOutline } from 'antd-mobile';
<span onClick={open}>搜</span>
```

## 示例
```tsx
import { List, NavBar, TabBar } from 'antd-mobile';
import {
  AppOutline,
  SearchOutline,
  SetOutline,
  UserOutline,
} from 'antd-mobile-icons';

export function HomePage() {
  return (
    <>
      <NavBar
        backIcon={<SearchOutline fontSize={20} />}
        right={<SetOutline fontSize={20} aria-label="设置" />}
        onBack={() => history.back()}
      >
        首页
      </NavBar>

      <List>
        {/* 图标随父级颜色继承 */}
        <List.Item prefix={<UserOutline fontSize={20} />} arrow>
          个人资料
        </List.Item>
      </List>

      <TabBar>
        <TabBar.Item key="home" icon={<AppOutline />} title="首页" />
        <TabBar.Item key="me" icon={<UserOutline />} title="我的" />
      </TabBar>
    </>
  );
}
```
