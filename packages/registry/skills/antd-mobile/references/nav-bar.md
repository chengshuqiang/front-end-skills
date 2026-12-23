---
skill: antd-mobile
title: NavBar
category: 导航
names: [NavBar]
summary: 二级页顶部标题栏，onBack 交给路由返回，right 放页面级操作
---

# `NavBar`

> 返回目录：[index.md](../index.md)

## 用途
每个二级页面顶部的导航栏，展示页面标题并提供返回入口与右侧操作位。移动端 H5 常嵌在 App 或微信 webview 内，原生导航栏不可控，`NavBar` 提供统一的自绘标题栏，同时保证标题与返回按钮的点击区域符合触控规范。它是页面骨架的第一块。

## 何时使用 / 何时不用
- 用：所有二级页面（详情、列表、表单、设置）的顶部标题栏。
- 用：需要在标题栏右侧放页面级操作（分享、筛选、保存）。
- 用：内嵌 webview 且需要与 App 原生标题栏视觉对齐的场景。
- 不用：一级 Tab 页顶部，改用大标题 + 品牌区，返回箭头没有意义。
- 不用：需要随滚动渐隐或变色的大图页头，改用自定义头图 + 吸顶简化标题。
- 不用：同时在页面内再用 `Tabs` 做导航并重复标题，视觉层级混乱。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `children` | 标题内容 | 建议不超过 8 个汉字，超出会挤掉右侧操作 |
| `back` | 返回按钮文案或图标 | 与 `backIcon` 配合，默认内置返回箭头 |
| `backIcon` | 自定义返回图标 | 传 `antd-mobile-icons` 节点替换默认箭头 |
| `onBack` | 返回回调 | 必须与路由策略一致，不要既 `history.back()` 又跳转 |
| `left` | 左侧自定义区域 | 传了 `left` 通常会替换返回区，注意保留返回能力 |
| `right` | 右侧操作区 | 放一个主操作，多个图标会挤压标题 |
| `safeArea` | 是否留出顶部安全区 | 沉浸式 / 全屏页面必须开启 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则标题栏高度、字号与下边距全部异常。
2. `onBack` 只做一件事：调用路由返回（`navigate(-1)` 或 `history.back()`）；不要再叠加一次业务跳转，否则会退两层。
3. 首页与一级 Tab 页不传 `onBack`，箭头不出现，避免用户误以为能返回。
4. 页面在 App 内嵌且已有原生标题栏时，关掉自绘 `NavBar` 或让 App 侧隐藏原生栏，双标题栏会占掉 88px 首屏空间。
5. 沉浸式页面（头图延伸到状态栏）必须开 `safeArea`，否则标题被状态栏遮住。
6. `right` 内的可点击元素点击区不小于 44×44px，并保证与标题间距足够，避免误触。
7. 固定顶部时给内容区加 `padding-top` 等于标题栏高度，或让内容从标题栏下开始滚动。
8. 标题为动态长文本（如商品名）时截断并保留省略号，不要让标题换行撑高标题栏。

## 反例
```tsx
// 错误：onBack 里既返回又跳转，一次点击退两层；首页也显示返回箭头
<NavBar onBack={() => { history.back(); navigate('/home'); }}>首页</NavBar>
```

## 示例
```tsx
import { NavBar } from 'antd-mobile';
import { MoreOutline, ShareOutline } from 'antd-mobile-icons';
import { useNavigate } from 'react-router-dom';

export function DetailNav({ onShare }: { onShare: () => void }) {
  const navigate = useNavigate();

  return (
    // 沉浸式页面开启 safeArea，避免标题被状态栏遮挡
    <NavBar
      safeArea
      onBack={() => navigate(-1)}  // 只做路由返回
      right={
        <div style={{ display: 'flex', gap: 16, fontSize: 20 }}>
          <ShareOutline aria-label="分享" onClick={onShare} />
          <MoreOutline aria-label="更多" onClick={() => navigate('/more')} />
        </div>
      }
    >
      商品详情
    </NavBar>
  );
}
```
