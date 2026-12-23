---
name: vue3
title: Vue 3
package: vue
description: Vue 3 开发规范：Composition API 写法、script setup、响应式取舍、computed/watch 用法、组件通信、生命周期、性能与 SSR 注意事项。当项目使用 Vue 3、编写 .vue 单文件组件、或需要 Vue 3 组合式 API 最佳实践时使用。
tags: [vue3, frontend, composition-api, reactivity]
docs: https://cn.vuejs.org/
---

# Vue 3 开发规范

## 核心约定

1. **统一 `<script setup lang="ts">`**，不写 Options API 新组件；顺序固定为 `script` → `template` → `style`。
2. **响应式选型**：对象/数组用 `reactive` 或 `ref`；基本类型一律 `ref`；跨组件传递的 state 用 `ref` 包装以免丢响应性。
3. **不要解构 `reactive`** 直接用，POJO 解构会丢失响应性；需要解构时用 `toRefs` / `storeToRefs`。
4. **props 只读**：需要派生值用 `computed`，需要双向绑定用 `defineModel()`。
5. **`computed` 不做副作用**，副作用放 `watch` 或事件回调。
6. **模板中不写复杂表达式**，超过一个条件的逻辑抽成 `computed` 或方法。

## 标准组件骨架

```vue
<script setup lang="ts">
interface Props {
  id: string;
  readonly?: boolean;
}
const props = withDefaults(defineProps<Props>(), { readonly: false });
const emit = defineEmits<{
  change: [value: string];
  close: [];
}>();

const model = defineModel<string>({ default: '' });

const loading = ref(false);
const displayId = computed(() => props.id.trim().toUpperCase());

watch(
  () => props.id,
  async (id, oldId) => {
    if (id === oldId) return;
    loading.value = true;
    try {
      model.value = await fetchDetail(id);
    } finally {
      loading.value = false;
    }
  },
  { immediate: true }
);

onMounted(() => {
  /* 需要 DOM 的操作放这里 */
});
</script>

<template>
  <div class="detail" :class="{ 'is-readonly': readonly }">
    <span>{{ displayId }}</span>
    <input v-model="model" :disabled="readonly" @change="emit('change', model)" />
  </div>
</template>

<style scoped>
.detail.is-readonly { opacity: 0.7; }
</style>
```

## 关键取舍

### ref vs reactive
- `ref`：可承载任意类型、可整体替换、可跨函数传递，**默认选择**。
- `reactive`：适合聚合的表单对象/局部状态；不可整体替换（会断引用）。
- 需要"重置为初始值"，用工厂函数 `const createForm = () => ({ ... })` 代替 `Object.assign`。

### watch vs watchEffect
- 源明确、需要旧值时用 `watch`；不要滥用 `watchEffect`（依赖收集隐式，难排查）。
- 监听对象深层属性：`watch(() => form.name, ...)` 优于 `watch(form, ..., { deep: true })`，后者开销大。
- 异步请求的 watch 回调要处理**竞态**：记录请求序号或使用 `AbortController`。

```ts
let seq = 0;
watch(() => props.keyword, async (kw) => {
  const current = ++seq;
  const result = await search(kw);
  if (current !== seq) return; // 丢弃过期响应
  list.value = result;
});
```

### 组件通信优先级
1. props / emit（父子）
2. `defineModel`（双向绑定）
3. `provide` / `inject`（跨层级，注入方提供默认值与类型）
4. Pinia（跨页面全局状态）
5. 事件总线：**不推荐**，Vue 3 已移除 `$on/$emit` 实例方法

## 性能与陷阱

- `v-for` 必须带稳定 `:key`，禁止用数组下标。
- `v-if` 与 `v-for` 不要同级使用；需要过滤时用 `computed`。
- 大列表用 `v-memo` 或虚拟滚动（`el-table-v2` / `vue-virtual-scroller`）。
- `shallowRef` 用于存放不参与深层响应的大对象（图表实例、DOM、第三方类实例）。
- 组件卸载要清理：定时器、`addEventListener`、`ResizeObserver`、WebSocket、ECharts 实例。
- 全局组件注册用插件形式，避免在 `main.ts` 里堆几十行 `app.component`。

## 自检清单

- [ ] 新组件用 `<script setup lang="ts">`
- [ ] props 有类型和默认值，未被直接赋值
- [ ] 所有异步 watch / 请求都有竞态或卸载保护
- [ ] `v-for` 使用业务唯一 key
- [ ] 副作用清理写在 `onBeforeUnmount` / watcher 的 stop 中
- [ ] 列表、图表、弹窗等重资源组件按需懒加载
