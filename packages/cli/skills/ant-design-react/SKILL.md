---
name: ant-design-react
title: Ant Design React
package: antd
description: 使用 React + antd 开发中后台：v5 主题 token、Form 受控与校验、Table 列配置与分页、Modal 表单、按需加载、暗色模式与 React 18/19 兼容问题。当项目依赖 antd、出现 <Button type="primary"> 等 antd 组件，或需要 React 企业级组件库实践时使用。
tags: [react, ui, admin, form]
docs: https://ant.design/
---

# Ant Design (React) 开发规范

## 版本前提

- `antd@5.x` 对应 React 18/19，使用 CSS-in-JS，**不再需要** 引入 `antd/dist/reset.css` 之外的样式文件。
- v4 的 `less` 变量定制在 v5 已废弃，统一改用 `ConfigProvider` 的 `theme`。

## 核心约定

1. **按需引入用 ES 模块直接 import**：`import { Button } from 'antd'`（v5 已支持 tree shaking），不要再配 `babel-plugin-import`。
2. **主题统一走 ConfigProvider**：

```tsx
<ConfigProvider
  locale={zhCN}
  theme={{
    token: { colorPrimary: '#1677ff', borderRadius: 6 },
    components: { Table: { headerBg: '#fafafa' } },
  }}
>
  <App />
</ConfigProvider>
```

3. **Form 受控**：`Form.useForm()` 获取实例；`name` 与 `Form.Item` 对应，`onFinish` 只在校验通过时触发。
4. **Table 用 `columns` + `rowKey`**，分页通过 `pagination` 受控；服务端分页必须 `total` 与 `current` 双向同步。
5. **Modal 表单**：用 `destroyOnClose` + `forceRender` 处理表单实例缺失；提交成功后 `form.resetFields()`。
6. **React 严格模式**：v5 的 `message` / `notification` 静态方法在 StrictMode 下会有上下文告警，改用 `App.useApp()`。

## 典型示例

```tsx
import { App, Button, Form, Input, Modal, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useState } from 'react';

interface Order { id: string; amount: number; status: string }

export function OrderPage() {
  const { message } = App.useApp();
  const [form] = Form.useForm<{ keyword: string }>();
  const [rows, setRows] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.listOrders({ page, keyword: form.getFieldValue('keyword') })
      .then((data) => {
        if (cancelled) return;
        setRows(data.items);
        setTotal(data.total);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };  // 卸载保护，避免 setState on unmounted
  }, [page]);

  const columns: ColumnsType<Order> = [
    { title: '订单号', dataIndex: 'id' },
    { title: '金额', dataIndex: 'amount', align: 'right', render: (v: number) => `¥${v.toFixed(2)}` },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button type="link" onClick={() => message.info(record.id)}>查看</Button>
      ),
    },
  ];

  return (
    <>
      <Form form={form} layout="inline" onFinish={() => setPage(1)}>
        <Form.Item name="keyword"><Input placeholder="搜索" allowClear /></Form.Item>
        <Form.Item><Button htmlType="submit" type="primary">查询</Button></Form.Item>
      </Form>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={rows}
        loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage, showSizeChanger: true }}
      />
    </>
  );
}
```

## 易错点

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `message` 无样式/告警 | 静态方法脱离 ConfigProvider | 用 `App` 包裹 + `App.useApp()` |
| Table 报 `rowKey` 告警 | 未指定唯一 key | 显式 `rowKey="id"` |
| Form 初始化值不生效 | 在 `useEffect` 中 `setFieldsValue` 早于挂载 | 用 `initialValues` 或 `Modal` 的 `forceRender` |
| 主题不生效 | 样式被局部 CSS 覆盖 | 检查 `:where()` 选择器权重，避免 `!important` |
| 打包体积大 | 引入 `antd/es/*` 全量 | 直接用具名导入，配 tree shaking |

## 自检清单

- [ ] 使用 ConfigProvider 管理 locale / theme
- [ ] 所有异步 setState 都有卸载或竞态保护
- [ ] Table 有 `rowKey`，分页参数受控
- [ ] 未混用 antd v4 的 less 定制方式
- [ ] 弹窗销毁后重置表单
