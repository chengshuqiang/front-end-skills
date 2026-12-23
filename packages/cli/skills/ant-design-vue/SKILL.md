---
name: ant-design-vue
title: Ant Design Vue
package: ant-design-vue
description: 使用 Ant Design Vue 开发 Vue 3 界面：按需引入、a-form 校验、a-table 分页与列配置、Modal/Drawer 表单、主题定制与国际化。当项目依赖 ant-design-vue、出现 a-* 组件、或需要 Vue 3 企业级设计语言方案时使用。
tags: [vue3, ui, admin, form]
docs: https://antdv.com/components/overview-cn
---

# Ant Design Vue 开发规范

## 版本与引入

- 仅支持 Vue 3（`ant-design-vue@4.x`），Vue 2 项目请勿使用。
- 推荐按需引入，避免全量样式体积：

```ts
// vite.config.ts
import Components from 'unplugin-vue-components/vite';
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers';

export default defineConfig({
  plugins: [
    Components({
      resolvers: [AntDesignVueResolver({ importStyle: 'less', resolveIcons: true })],
    }),
  ],
});
```

- 全局中文语言包：`<a-config-provider :locale="zhCN">`，`import zhCN from 'ant-design-vue/es/locale/zh_CN'`。

## 核心约定

1. **表单使用 `a-form` + `:rules`**，`name` 字段必须与 `v-model:value` 绑定的字段同名，否则校验不生效。
2. **`v-model:value`** 是 Ant Design Vue 的默认绑定形式（不是 `v-model`），`checked` / `open` / `file-list` 同理按组件文档。
3. **表格列用 `columns` 数组声明**，自定义渲染用 `customRender` 或 `#bodyCell` 插槽。
4. **弹窗表单**：`a-modal` 关闭后必须重置表单（`formRef.resetFields()`），并区分"编辑 vs 新增"的初始化时机。
5. **主题定制用 ConfigProvider 的 `theme.token`**，不要覆盖 `.ant-*` 内部 class。

## 典型示例

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue';
import type { FormInstance, TableColumnsType } from 'ant-design-vue';
import { message } from 'ant-design-vue';

const formRef = ref<FormInstance>();
const form = reactive({ name: '', type: 'a', owner: '' });

const columns: TableColumnsType<Row> = [
  { title: '名称', dataIndex: 'name', key: 'name' },
  { title: '类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '操作', key: 'action', width: 160, fixed: 'right' },
];

async function submit() {
  try {
    await formRef.value?.validate();
  } catch {
    return; // 校验失败时 validate 会 reject，必须 catch 否则控制台报错
  }
  await api.create({ ...form });
  message.success('创建成功');
}
</script>

<template>
  <a-form ref="formRef" :model="form" :label-col="{ span: 5 }" :wrapper-col="{ span: 17 }">
    <a-form-item label="名称" name="name" :rules="[{ required: true, message: '请输入名称' }]">
      <a-input v-model:value="form.name" />
    </a-form-item>
    <a-form-item label="类型" name="type" :rules="[{ required: true }]">
      <a-select v-model:value="form.type" :options="[{ value: 'a', label: 'A' }]" />
    </a-form-item>
  </a-form>

  <a-table
    :columns="columns"
    :data-source="rows"
    :pagination="{ current: page, pageSize: size, total, showSizeChanger: true }"
    :loading="loading"
    row-key="id"
    @change="handleTableChange"
  >
    <template #bodyCell="{ column, record }">
      <template v-if="column.key === 'action'">
        <a-button type="link" @click="edit(record)">编辑</a-button>
      </template>
    </template>
  </a-table>
</template>
```

## 易错点

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 校验不触发 | `a-form-item` 缺 `name` 或与 model 字段不一致 | 保持 name 与 `v-model:value` 字段同名 |
| 表格分页不刷新 | 使用内置分页但未监听 `@change` | 在 `handleTableChange` 中更新 page/size 并请求 |
| Modal 内容残留 | 弹窗未销毁 | `:destroy-on-close="true"` + `resetFields()` |
| 样式重复冲突 | 全量引入 + 按需引入并存 | 只保留一种引入方式 |
| message 样式缺失 | 按需引入未引样式 | 引入 `ant-design-vue/es/message/style` 或全量样式 |

## 自检清单

- [ ] 只引入一次样式（按需或全量）
- [ ] 表单 name 与 model 字段一致，提交前 `validate()` 已 catch
- [ ] 表格 `row-key` 唯一
- [ ] Modal/Drawer 关闭后重置表单
- [ ] 已配置 `a-config-provider` 的 locale 与 theme.token
