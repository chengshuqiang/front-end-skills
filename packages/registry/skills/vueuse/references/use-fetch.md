---
skill: vueuse
title: useFetch
category: Network 网络
names: [useFetch]
summary: 基于 fetch 的轻量请求封装，返回响应式数据与状态，适合简单的 GET 拉取
---

# `useFetch`

> VueUse（vueuse）· 分类：Network 网络
> 返回目录：[index.md](../index.md)

## 用途

对浏览器 `fetch` 的薄封装：给定 URL 后返回 `data` / `error` / `isFetching` / `isFinished` / `abort` 等响应式状态，省掉手写 loading 与错误位。它解决的是"发一次请求并把结果放进 ref"，不解决缓存、去重、重试、失效刷新。

## 何时使用 / 何时不用

- 用：加载字典、配置、静态 JSON 等一次性的简单 GET。
- 用：需要在模板里直接消费 `data` 与 `isFetching`。
- 用：`await useFetch(url).json()` 在 `setup` 里同步取初始数据。
- 不用：需要缓存、重试、去重、轮询、乐观更新的业务数据，改用 TanStack Query（Vue Query）。
- 不用：需要统一的 baseURL、拦截器、鉴权刷新，改用项目的 axios 实例配 `useAxios`。
- 不用：分页列表与无限滚动，自己维护序号丢弃过期响应更可控。

## 签名与返回值

```ts
const { data, error, isFetching, isFinished, execute, abort } = useFetch(url, options?)
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `url` | `string \| Ref<string>` | 请求地址，支持 ref，变更后需自己重新 `execute()` |
| `options.immediate` | `boolean` | 默认 `true`；为 `false` 时需手动 `execute()` |
| `options.refetch` | `boolean` | 默认 `false`；`url` 为 ref 时变更自动重发 |
| `options.timeout` | `number` | 默认 `0`（不超时），单位毫秒 |
| `options.initialData` | `T` | `data` 的初始值，避免模板里判空 |

返回值包含 `data`（`Ref`）、`error`（`Ref<Error>`）、`isFetching` / `isFinished` / `statusCode`（`Ref`），以及 `execute()` / `abort()` / `response`。响应体不会自动解析，需调用 `json()` / `text()` / `blob()`。

## 使用规范

1. 响应必须显式解析：`useFetch(url)` 只完成请求，不给你对象，`await res.json()` 或 `res.data.value` 配合 `json()` 使用。
2. SSR 安全：`setup` 顶层直接 `await` 会让服务端也发请求，非同构接口要配 `immediate: false` 放到 `onMounted`。
3. 竞态自负：连续改 `url` 时旧响应可能后到，翻页、搜索场景要自己加递增序号判断后丢弃。
4. `timeout` 只 reject 不中断连接，需要真正取消就配 `AbortController` 或调用返回的 `abort()`。
5. `refetch` 只在 `url` 是 ref 时生效，传字符串不会因为外部参数变化重新请求。
6. 非 2xx 状态码默认不抛错，要检查 `statusCode.value`，否则会把错误页当成功数据渲染。
7. 组件卸载时自动 abort，但组件外调用需自己 `abort()`，否则请求泄漏。
8. 需要带 cookie 或自定义头时显式传 `fetchOptions`（如 `credentials: 'include'`），默认行为与原生 `fetch` 一致。

## 反例

```ts
// 错误：把响应对象当数据直接用
const { data } = useFetch('/api/user');
console.log(data.value.name); // undefined，data 里是 Response

// 错误：翻页依赖自动 refetch，旧响应后到覆盖新页
const page = ref(1);
const { data } = useFetch(computed(() => `/api/list?page=${page.value}`), { refetch: true });
```

## 示例

```vue
<script setup lang="ts">
import { useFetch } from '@vueuse/core';
import { ref, computed, watch } from 'vue';

interface DictItem { label: string; value: string }

const keyword = ref('');
const list = ref<DictItem[]>([]);
const url = computed(() => `/api/dict?kw=${encodeURIComponent(keyword.value)}`);

const { data, error, isFetching, execute, abort } = useFetch(url, {
  immediate: false, // 手动控制时机，避免 SSR 与服务端重复请求
  timeout: 8000,
  refetch: false,
});

let seq = 0;
async function load() {
  const current = ++seq;
  await execute();
  if (current !== seq) return; // 丢弃过期响应
  if (data.value) list.value = await data.value.json();
}

watch(keyword, load, { immediate: true });
onBeforeUnmount(abort);
</script>

<template>
  <input v-model="keyword" />
  <p v-if="isFetching">加载中…</p>
  <p v-else-if="error">加载失败：{{ error.message }}</p>
  <ul>
    <li v-for="item in list" :key="item.value">{{ item.label }}</li>
  </ul>
</template>
```
