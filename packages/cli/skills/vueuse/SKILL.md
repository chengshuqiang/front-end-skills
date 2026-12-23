---
name: vueuse
title: VueUse
package: "@vueuse/core"
description: VueUse 组合式工具库使用规范：常用 composable 选型（useDebounceFn、useElementSize、useIntersectionObserver、useStorage 等）、SSR/浏览器环境安全、清理与性能陷阱。当项目依赖 @vueuse/core、需要防抖节流/存储/设备能力/观察器，或想避免重复造工具函数时使用。
tags: [vue3, utils, composables]
docs: https://vueuse.org/
---

# VueUse 使用规范

## 何时使用

- 需要防抖、节流、防抖 ref、本地存储、剪贴板、全屏、媒体查询、元素可见性等通用能力。
- 优先用 VueUse 已实现且带清理逻辑的 composable，**不要手写** `addEventListener` + `removeEventListener`。
- 注意：VueUse 是 Vue 3 生态库（`@vueuse/core`），React 项目不要混入。

## 安装

```bash
pnpm add @vueuse/core
# 常用扩展：@vueuse/router、@vueuse/integrations、@vueuse/components
```

## 常用清单

| 需求 | API |
| --- | --- |
| 防抖/节流 | `useDebounceFn` / `useThrottleFn` / `refDebounced` |
| 本地存储 | `useStorage` / `useSessionStorage` |
| 元素尺寸 | `useElementSize` / `useResizeObserver` |
| 滚动位置 | `useScroll` / `useWindowScroll` |
| 可见性/懒加载 | `useIntersectionObserver` |
| 媒体查询 | `useMediaQuery` / `usePreferredDark` |
| 剪贴板 | `useClipboard` |
| 异步请求 | `useAsyncState` / `useFetch` |
| 全屏/权限 | `useFullscreen` / `usePermission` |
| 事件监听 | `useEventListener` |

## 典型写法

```ts
import {
  refDebounced,
  useClipboard,
  useElementSize,
  useEventListener,
  useIntersectionObserver,
  useStorage,
} from '@vueuse/core';

// 1. 搜索输入防抖：UI 即时反馈，请求用防抖值
const keyword = ref('');
const debouncedKeyword = refDebounced(keyword, 300);
watch(debouncedKeyword, (kw) => search(kw), { immediate: true });

// 2. 表格容器高度自适应
const tableWrap = useTemplateRef<HTMLElement>('tableWrap');
const { height } = useElementSize(tableWrap);
const tableHeight = computed(() => Math.max(height.value - 48, 240));

// 3. 设置持久化
const settings = useStorage('app-settings', { theme: 'light', dense: false });

// 4. 懒加载埋点：进入视口只触发一次
const target = useTemplateRef<HTMLElement>('banner');
const { stop } = useIntersectionObserver(
  target,
  ([entry]) => {
    if (!entry?.isIntersecting) return;
    report('banner:view');
    stop(); // 一次即止，必须 stop
  },
  { threshold: 0.5 }
);

// 5. 剪贴板
const { copy, copied, isSupported } = useClipboard({ legacy: true });

// 6. 全局事件（自动在作用域销毁时解绑）
useEventListener(window, 'keydown', (event) => {
  if (event.key === 'Escape') close();
});
```

## 陷阱与约定

1. **SSR 安全**：`useStorage`、`useMediaQuery`、`useElementSize` 等在服务端无 `window`，只在 `onMounted` 后使用，或用 `useStorage` 的 `ssr` 选项做首屏 hydration。
2. **watch 与 EffectScope**：在组件 `setup` 之外（如普通函数）调用 composable，需显式 `effectScope()` 管理，否则不会自动释放。
3. **`useFetch` 的取消**：切换参数时旧请求需 `abort()`，否则数据错乱；复杂场景（重试、缓存、去重）优先用 TanStack Query / SWR 等专用库。
4. **不要用 `useAsyncState` 做列表分页**：它没有缓存与 key 概念，分页抖动会闪烁；用显式 loading + 竞态序号。
5. **`useStorage` 存大对象**：会同步序列化到 localStorage，大数组会卡顿，改用 IndexedDB（`useIDBKeyval`）。
6. **`refDebounced` 与手动 `watch` 组合**时注意首个值：需要首次立刻请求时加 `{ immediate: true }`。

## 自检清单

- [ ] 事件监听没有手写 add/remove，改用 `useEventListener`
- [ ] 观察器触发一次后调用 `stop()`
- [ ] SSR 项目确认所有浏览器 API 在 `onMounted` 之后
- [ ] 大对象未写入 `useStorage`
- [ ] 未把 VueUse 用于非 Vue 项目
