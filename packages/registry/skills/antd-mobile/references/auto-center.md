---
skill: antd-mobile
title: AutoCenter
category: 布局
names: [AutoCenter]
summary: 大屏与平板上把移动端内容限宽居中，避免内容被拉伸
---

# `AutoCenter`

> 返回目录：[index.md](../index.md)

## 用途
移动端 H5 常会在平板、桌面浏览器、微信 PC 端被打开，内容会被拉到 100% 宽度导致字号与间距失真。`AutoCenter` 把内容限制在最大宽度内并水平居中，两侧留白，使移动端版式在大屏上保持原有比例。它是最省事的「一套代码兼顾大屏」方案。

## 何时使用 / 何时不用
- 用：面向大屏兜底的移动端 H5，整体内容需要一个最大宽度。
- 用：平板 / 折叠屏展开态下希望版式保持在手机比例。
- 不用：项目已通过 `rem` 或 `vw` 做等比缩放适配，再套 `AutoCenter` 会形成双重约束。
- 不用：桌面与移动需要完全不同的布局结构，应做响应式拆分而不是限宽。
- 不用：桌面端 `antd` 的 `Layout` / 栅格体系里嵌 `AutoCenter`，两套宽度规范互相覆盖。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `maxWidth` | 内容最大宽度 | 传数值（px）；具体默认值以安装版本为准 |
| `children` | 被限宽的内容 | 通常包住整个页面主体，不要只包某一个卡片 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则居中容器的 `margin: auto` 与最大宽度变量不生效。
2. `AutoCenter` 只包一次，放在路由出口外层；页面内部再包一层会造成左右边距反复叠加。
3. 固定底部操作栏、`TabBar` 与 `AutoCenter` 内的内容宽度必须一致，否则大屏上底栏会横贯整屏而内容居中。
4. 不要把 `max-width` 媒体查询与 `AutoCenter` 同时写，宽度约束只保留一处。
5. 大屏下两侧留白区域是空白，需要背景铺满时给外层设背景色，`AutoCenter` 内部保持内容色。
6. 与 375 设计稿换算方案共存时，`maxWidth` 以换算后的像素值为准，不要混用 `rem` 与 `px` 单位。
7. 触控场景保持不变，但大屏下 `Picker`、`Popup` 等弹层仍会全宽渲染，需要给弹层容器加宽度约束。

## 反例
```tsx
// 错误：页面内再次限宽，与 AutoCenter 形成双重约束，边距被压两次
<AutoCenter maxWidth={750}>
  <div style={{ maxWidth: 600, margin: '0 auto' }}>{children}</div>
</AutoCenter>
```

## 示例
```tsx
import { AutoCenter, NavBar, TabBar } from 'antd-mobile';
import { AppOutline, UserOutline } from 'antd-mobile-icons';

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AutoCenter maxWidth={750}>
      <NavBar>会员中心</NavBar>
      <main style={{ minHeight: 'calc(100vh - 45px - 50px)' }}>{children}</main>

      {/* 底栏与内容同宽，大屏下产线一致 */}
      <TabBar>
        <TabBar.Item key="home" icon={<AppOutline />} title="首页" />
        <TabBar.Item key="me" icon={<UserOutline />} title="我的" />
      </TabBar>
    </AutoCenter>
  );
}
```
