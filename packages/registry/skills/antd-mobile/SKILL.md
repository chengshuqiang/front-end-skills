---
name: antd-mobile
title: Ant Design Mobile
package: antd-mobile
version: 5.x
description: Ant Design Mobile（React 移动端）开发规范：Button/Form/Popup/Dialog/Toast/List/InfiniteScroll/Picker/Tabs/TabBar 等组件的选型与写法约束，命令式 API（Toast.show、Dialog.confirm、ActionSheet.show）、ConfigProvider 与 CSS 变量主题、安全区与 375 设计稿适配、长列表与图片性能、表单校验与弹层职责划分。当项目依赖 antd-mobile 或需要 React H5 组件库 API 细节时使用。
tags: [react, mobile, h5, ui, components]
docs: https://mobile.ant.design/zh/components/button
---


# Ant Design Mobile 开发规范

本文规定每个组件"什么时候用、怎么写、什么不能写"。未列出的属性以安装版本文档为准。

## 适用场景

- 项目使用 `antd-mobile`（v5）开发 React H5 / 移动端内嵌页，需要选组件或写交互。
- 需要搭移动端标准页面骨架：NavBar + 列表 + 底部 TabBar + 下拉刷新 + 无限滚动。
- 需要统一弹层职责（Popup / Dialog / Toast / ActionSheet）与命令式调用方式。
- 需要处理 375 设计稿适配、刘海屏安全区、键盘顶起、暗色与品牌色。
- 需要排查样式错乱、弹层被遮挡、长列表卡顿、表单校验不触发等问题。

## 使用流程

1. 先确认项目安装的包与主版本（查 `package.json` 与 lock 文件），不同大版本的 API 不通用。
2. 在本 skill 的 [index.md](index.md) 按业务意图锁定条目，再打开对应的 `references/<file>.md`，不要一次性读全部。
3. 按该条目的"关键 API / 使用规范"写代码；属性名、事件名、导出名以安装版本的官方文档为准，不凭记忆补参数。
4. 完成后逐条对照本文件"自检清单"，并跑项目自身的类型检查、Lint 与构建。

## 通用规范

1. **全局样式只引一次**：入口文件 `import 'antd-mobile/es/global'`，缺这一行会出现动画缺失、图标错位、间距异常。CSS 框架（如 reset）在其之前引入。
2. **按需具名导入**：`import { Button, List } from 'antd-mobile'`，v5 支持 tree shaking；禁止 `import * as antd`，也禁止从 `antd-mobile/es/components/...` 深层路径取业务组件（内部结构可能变化）。
3. **主题走 CSS 变量**：品牌色、圆角、字号统一在 `ConfigProvider` 的 `theme` 里覆盖 `--adm-*` 变量，不要写 `.adm-button { ... }` 这类内部类名。
4. **弹层职责固定**：`Popup` 承载自定义浮层内容、`Dialog` 做二次确认、`Toast` 做轻提示、`ActionSheet` 做动作列表。四者禁止互相顶替（例如用 Popup 手写确认按钮）。
5. **表单只走 `Form` + `rules`**：校验错误由 `Form.Item` 渲染，业务代码不写 if 判断提示；提交逻辑写在 `onFinish`（只有校验通过才触发）。
6. **长列表只做增量渲染**：分页用 `InfiniteScroll`（`loadMore` 返回 Promise，`hasMore` 控制到底），超长列表用虚拟列表；图片必须 `Image lazy`。
7. **手势用组件能力**：下拉刷新 `PullToRefresh`、滑动删除 `SwipeAction`、拖动悬浮 `FloatingBubble`，不要手写 `touchmove` 惯性逻辑。
8. **适配与安全区**：`<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`；间距按 375 设计稿换算 rem/vw；底部固定区域加 `padding-bottom: env(safe-area-inset-bottom)` 或 `SafeArea` 组件。
9. **键盘与视口**：输入区被键盘遮挡时监听 `visualViewport` 变化或滚动到可视区，不要用固定 `100vh` 布局（移动端浏览器 `vh` 不含地址栏收缩）。
10. **不混桌面端**：同一页面不要同时用 `antd` 与 `antd-mobile`；内部实现型 hooks（`usePropsValue`、`useMutationObserver` 等）禁止在业务里依赖。

## 组件 / API 目录

共 78 个条目，已拆分为 `references/` 下的单文件：**先读 [index.md](index.md) 选型，再按需打开对应文件**，不要一次性读取全部。

| 分类 | 条目数 |
| --- | --- |
| 通用 | 8 |
| 布局 | 10 |
| 导航 | 9 |
| 数据录入 | 20 |
| 数据展示 | 11 |
| 反馈 | 13 |
| 命令式 API | 7 |

完整清单与文件映射见 [index.md](index.md)。

## 代码模板

```tsx
// 标准列表页：NavBar + List + 下拉刷新 + 无限滚动 + 弹层 + 命令式反馈
import { Dialog, InfiniteScroll, List, NavBar, Popup, PullToRefresh, Toast } from 'antd-mobile';
import { useRef, useState } from 'react';

interface Order { id: string; title: string; time: string }

export function OrderList() {
  const [items, setItems] = useState<Order[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const cursorRef = useRef<string | undefined>(undefined); // 游标放 ref，避免闭包拿到旧值
  const loadingRef = useRef(false);

  // 加载更多必须返回 Promise，并拦截并发，否则 InfiniteScroll 会重复请求同一页
  async function loadMore() {
    if (loadingRef.current || !hasMore) return;
    loadingRef.current = true;
    try {
      const next = await api.orders({ cursor: cursorRef.current });
      cursorRef.current = next.nextCursor;
      setItems((prev) => [...prev, ...next.items]); // 函数式更新，不依赖闭包里的 items
      setHasMore(next.hasMore);                      // 没有更多必须置 false，否则会一直请求
    } finally {
      loadingRef.current = false;
    }
  }

  // 下拉刷新：先重置游标与列表，再走同一条加载逻辑
  async function refresh() {
    cursorRef.current = undefined;
    setItems([]);
    setHasMore(true);
    await loadMore();
  }

  async function remove(id: string) {
    await api.removeOrder(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
    Toast.show({ content: '已删除' });          // duration 默认 2000ms，需要更久再显式传
  }

  return (
    <>
      <NavBar onBack={() => history.back()} right={<span onClick={() => setFilterOpen(true)}>筛选</span>}>
        订单
      </NavBar>

      <PullToRefresh onRefresh={refresh}>
        <List>
          {items.map((item) => (
            <List.Item
              key={item.id}
              description={item.time}
              arrow
              onClick={() =>
                Dialog.confirm({
                  content: `确认删除订单 ${item.id}？该操作不可撤销`,
                  onConfirm: () => remove(item.id),   // 返回 Promise，确认按钮自动 loading
                })
              }
            >
              {item.title}
            </List.Item>
          ))}
        </List>
        <InfiniteScroll loadMore={loadMore} hasMore={hasMore} />
      </PullToRefresh>

      {/* 自定义浮层用 Popup，确认用 Dialog，不要互相顶替 */}
      <Popup visible={filterOpen} onMaskClick={() => setFilterOpen(false)} bodyStyle={{ height: '60vh' }}>
        <FilterPanel onSubmit={() => setFilterOpen(false)} />
      </Popup>
    </>
  );
}
```

```tsx
// 入口：全局样式 + ConfigProvider 主题与语言（CSS 变量，不改内部类名）
import 'antd-mobile/es/global';
import { ConfigProvider } from 'antd-mobile';
import zhCN from 'antd-mobile/es/locales/zh-CN';

export function Root() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{ '--adm-color-primary': '#1677ff', '--adm-font-size-main': '15px' }}
    >
      <App />
    </ConfigProvider>
  );
}
```

## 常见错误对照

| 现象 | 根因 | 正确做法 |
| --- | --- | --- |
| 组件无样式、动画丢失 | 未引入 `antd-mobile/es/global` | 应用入口引入一次，且放在自定义 reset 之后 |
| 弹层被业务 fixed 元素遮挡 | 手写 `z-index` 抢占层级 | 通过组件层级/容器配置解决，不要全局 `!important` |
| 底部按钮被系统手势条压住 | 忽略安全区 | 固定底部栏加 `env(safe-area-inset-bottom)` 或 `SafeArea` |
| 输入框被键盘遮挡 | 固定 `100vh` 布局 | 监听 `visualViewport` 或聚焦时滚动到可视区 |
| 列表滑动卡顿、内存上涨 | 全量渲染 + 大图直出 | `InfiniteScroll`/虚拟列表 + `Image lazy` + 压缩图 |
| `loadMore` 反复请求同一页 | 未拦截并发，或 `hasMore` 未置 false | 请求中标记 loading，到底后 `setHasMore(false)` |
| 下拉刷新后列表出现重复项 | 游标取自闭包里的旧列表，或刷新时未重置游标 | 游标放 ref，刷新先重置游标再用函数式更新追加 |
| 表单校验不生效、提交两次 | 规则写在提交函数 / 按钮又绑 `onClick` | 用 `Form.Item` 的 `rules`，只在 `onFinish` 提交 |
| Toast 一直不消失或堆叠 | 传了 `duration: 0`，或同一操作重复调用 | 用默认时长或显式 `duration`，一次操作只提示一条 |
| 从详情返回后表单值残留 | `Popup` 未开 `destroyOnClose` | 关闭时重置状态或开 `destroyOnClose` |
| 页面既有 antd 又有 antd-mobile 样式打架 | 两套库同页混用 | 同一路由只用一个库，桌面/移动端拆页面 |

## 自检清单

- [ ] 已引入 `antd-mobile/es/global`，根节点有 `ConfigProvider`
- [ ] 主题只改 `--adm-*` CSS 变量，未覆盖内部类名
- [ ] 尺寸按 375 设计稿换算 rem/vw，底部有安全区适配
- [ ] 长列表用 `InfiniteScroll`/虚拟列表，图片 `lazy` 且压缩
- [ ] 弹层职责正确（Popup / Dialog / Toast / ActionSheet 各司其职），且可遮罩关闭
- [ ] 表单校验写在 `rules`，提交只在 `onFinish`，按钮有 `loading` 防重复
- [ ] 命令式 API 的 `onConfirm` 返回 Promise，`duration` 只在需要非默认时长时显式传，且未在组件卸载后调用
- [ ] 同一页面未与桌面端 `antd` 混用，返回键与路由行为一致
