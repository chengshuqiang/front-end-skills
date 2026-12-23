---
name: element-plus
title: Element Plus
package: element-plus
description: 使用 Element Plus 开发 Vue 3 中后台界面：组件选型、表单校验、表格与分页、主题定制、按需引入、国际化与性能实践。当项目依赖 element-plus、出现 el-* 组件、或需要 Vue 3 桌面端组件库方案时使用。
tags: [vue3, ui, admin, form]
docs: https://element-plus.org/zh-CN/
---

# Element Plus 开发规范

## 何时使用

- 项目已依赖 `element-plus`，模板中出现 `el-button` / `el-table` / `el-form` 等组件。
- 需要为中后台补充 CRUD 页面、弹窗表单、表格筛选与分页。
- 不要为同一 UI 职责混入 Vant / Naive UI 等其他组件库。

## 安装与按需引入

```ts
// vite.config.ts —— 推荐自动按需引入，避免全量注册
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';

export default defineConfig({
  plugins: [
    AutoImport({ resolvers: [ElementPlusResolver()] }),
    Components({ resolvers: [ElementPlusResolver()] }),
  ],
});
```

使用 `ElMessage` / `ElMessageBox` / `ElNotification` 这类**服务式 API** 时，样式需单独引入一次：

```ts
import 'element-plus/es/components/message/style/css';
```

## 核心约定

1. **表单必走 `el-form` + `rules`**，不要手写 if 校验；提交前统一 `await formRef.value.validate()`。
2. **表格列用 `el-table-column` 声明**，字段命名与后端 DTO 对齐；金额/时间用 `formatter` 或插槽统一格式化。
3. **弹窗表单必须 `destroy-on-close`**，并在 `@closed` 中 `resetFields()`，避免脏数据残留。
4. **受控与 v-model**：Element Plus 组件均有 `v-model` / `update:xxx` 事件，禁止手动操作内部 DOM。
5. **主题定制用 CSS 变量**（`--el-color-primary` 等），不要覆盖 `.el-xxx` 内部类名做深度定制。

## 常见任务

### 列表页（查询 + 分页 + 加载态）

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue';
import type { FormInstance } from 'element-plus';

const loading = ref(false);
const rows = ref<Order[]>([]);
const query = reactive({ keyword: '', page: 1, size: 20 });
const total = ref(0);

async function fetchList() {
  loading.value = true;
  try {
    const data = await api.listOrders({ ...query });
    rows.value = data.items;
    total.value = data.total;
  } finally {
    loading.value = false; // 必须在 finally 关闭，避免请求异常后表格永久转圈
  }
}
</script>

<template>
  <el-table v-loading="loading" :data="rows" border stripe>
    <el-table-column prop="id" label="订单号" width="180" />
    <el-table-column prop="amount" label="金额" align="right">
      <template #default="{ row }">{{ formatMoney(row.amount) }}</template>
    </el-table-column>
    <template #empty><el-empty description="暂无数据" /></template>
  </el-table>
  <el-pagination
    v-model:current-page="query.page"
    v-model:page-size="query.size"
    :total="total"
    layout="total, sizes, prev, pager, next"
    @change="fetchList"
  />
</template>
```

### 表单校验（自定义规则 + 异步校验）

```ts
const rules: FormRules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'change'] },
  ],
  code: [
    {
      trigger: 'blur',
      validator: async (_rule, value, callback) => {
        if (!value) return callback(new Error('请输入编码'));
        const taken = await api.existsCode(value);
        return taken ? callback(new Error('编码已存在')) : callback();
      },
    },
  ],
};
```

> `validator` 必须**调用一次 callback**；用 async 时不要既 `return false` 又 `callback`，否则校验永远挂起。

## 易错点

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 组件无样式 | 只装了 `element-plus` 未引样式 | 按需引入插件 + 服务式 API 单独引 style/css |
| `ElMessage` 提示重复弹 | 每次渲染都调用 | 调用放在事件处理函数内 |
| 弹窗关闭后表单残留 | 复用同一个 form 实例 | `destroy-on-close` + `resetFields()` |
| 表格不刷新 | 直接改对象属性但 `data` 引用未变 | 用 `tableRef.clearSelection()` 或替换数组引用 |
| 深色主题错乱 | 手动覆盖内部 class | 用 `--el-color-primary` 等 CSS 变量 + `html.dark` |

## 自检清单

- [ ] 没有混用其他组件库
- [ ] 表单有 rules 且有提交前 validate
- [ ] loading 状态在 `finally` 中复位
- [ ] 表格空态、错误态都有兜底
- [ ] 分页参数与后端约定一致（page 从 1 还是 0 开始）
- [ ] 未覆盖 `.el-*` 内部样式做业务定制
