---
skill: antd-mobile
title: Footer
category: 布局
names: [Footer]
summary: 页面底部说明区，放版本号、协议链接与备案信息
---

# `Footer`

> 返回目录：[index.md](../index.md)

## 用途
页面内容结束后的说明区，用来承载版本号、公司名、备案信息、协议与帮助链接等次要信息。它统一了底部说明文字的字号、颜色与行距，避免各页面自己写一段灰字。移动端常用于「我的」页、登录页、设置页的最底部。

## 何时使用 / 何时不用
- 用：登录 / 注册页底部放「登录即代表同意《用户协议》《隐私政策》」。
- 用：「我的」页底部放版本号与客服入口。
- 用：页面需要补充免责声明、备案号等法务信息。
- 不用：放主操作按钮或表单提交按钮，改用固定底栏 + `SafeArea`。
- 不用：放导航入口（如「首页 / 我的」），改用 `TabBar`。
- 不用：在内容很短的页面用它强行把内容顶上去，布局问题用 `min-height` 与 `flex` 解决。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `label` | 主说明文字 | 通常放版本号或公司名，字号最小 |
| `content` | 内容区 | 可放链接型协议，`children` 也可承载 |
| `chips` | 链接块排布方式，`single` / `multiple` | 传 `multiple` 时多个链接横向排列 |
| `children` | 自定义内容 | 放可点击的协议链接节点（普通 `span` / `a` 即可） |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则底部说明的字号与颜色变量缺失，会显示成正文黑字。
2. 页面有固定底栏时，`Footer` 与底栏之间要留出底栏高度 + `env(safe-area-inset-bottom)` 的间距，否则协议文字被遮住。
3. 协议链接必须是可点击元素（`onClick` 或 `a`），并给足点击区域；不要只用不同颜色暗示可点。
4. 文案要简短，移动端底部说明超过三行会显著拉长页面，法务文本建议跳独立页面。
5. 版本号从构建变量读取，不要手写，避免发版后忘记更新导致排查困难。
6. `Footer` 不参与 `PullToRefresh` 的下拉区域计算，放在可滚动内容最末尾即可。
7. 不要在这里放营销外链跳转按钮，`Footer` 是说明区，不是入口区。

## 反例
```tsx
// 错误：用 Footer 放主操作按钮；版本号手写；页面有固定底栏却没留安全区间距
<>
  <Footer><Button block color="primary">立即登录</Button></Footer>
  <Footer label="v1.0.0" />
</>
```

## 示例
```tsx
import { Footer, SafeArea } from 'antd-mobile';

// 版本号来自构建注入，避免手写遗漏
const VERSION = import.meta.env.VITE_APP_VERSION ?? 'dev';

export function LoginFooter() {
  return (
    <div
      style={{
        // 给底部固定栏留出高度与安全区，避免协议文字被遮挡
        marginTop: 24,
        paddingBottom: 'calc(64px + env(safe-area-inset-bottom))',
      }}
    >
      <Footer
        label={`v${VERSION}`}
        content="登录即代表你已阅读并同意"
        chips="multiple"
      >
        {/* 链接节点自带点击区域，不要只靠颜色区分 */}
        <span
          style={{ color: 'var(--adm-color-primary)', padding: '0 4px' }}
          onClick={() => navigate('/agreement')}
        >
          《用户协议》
        </span>
        <span
          style={{ color: 'var(--adm-color-primary)', padding: '0 4px' }}
          onClick={() => navigate('/privacy')}
        >
          《隐私政策》
        </span>
      </Footer>
      <SafeArea position="bottom" />
    </div>
  );
}
```
