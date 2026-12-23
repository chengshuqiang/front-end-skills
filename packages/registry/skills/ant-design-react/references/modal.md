---
skill: ant-design-react
title: Modal
category: 反馈
names: [Modal]
summary: 阻断当前流程的居中对话框，用于二次确认、轻量表单与详情弹层
---

# `Modal`

> 返回目录：[index.md](../index.md)

## 用途
需要用户集中注意力才能继续时，用居中浮层截断当前流程，确认或填写后再回到页面。视觉上是带遮罩的卡片，含标题、内容区与底部按钮区。

## 何时使用 / 何时不用
- 用：删除、发布等不可逆操作前的二次确认。
- 用：字段较少（5 个以内）的创建/编辑表单。
- 用：不想跳页面的补充填写。
- 不用：内容很长或需要多步 → 用 `Drawer` 或独立页面。
- 不用：行内轻量确认 → 用 `Popconfirm`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `open` | 是否显示，受控 | v5 用 `open`，旧 `visible` 已废弃 |
| `onCancel` | 遮罩、右上角、ESC 触发 | 必须自己置 false，否则关不掉 |
| `onOk` | 确认按钮回调 | 组件不发请求，异步配 `confirmLoading` |
| `confirmLoading` | 确认按钮加载态 | 防重复点击必开 |
| `destroyOnHidden` | 关闭后销毁子内容 | 旧版名为 `destroyOnClose` |

## 使用规范
1. 具名导入 `import { Modal } from 'antd'`，业务里优先用 `App.useApp().modal` 以跟随主题。
2. `open` 与 `onCancel` 必须配对，漏写 `setOpen(false)` 是弹窗关不掉的第一大原因。
3. 弹窗内表单配 `destroyOnHidden` 或在关闭后 `resetFields()`，否则残留上次输入。
4. `Form.useForm()` 在内容未渲染时是空实例，用 `forceRender`（旧版能力）或把 `<Form>` 提到 Modal 外层。
5. 异步确认只切 `confirmLoading`，不改按钮文案，避免按钮宽度跳动。
6. 不要在渲染期调用 `Modal.confirm`，否则每次重渲染都会多弹一层；业务提示统一走 `App.useApp().modal`。

## 反例
```tsx
// 错误：onCancel 没有置 false（弹窗关不掉）；表单实例在内容未挂载时创建
<Modal open onOk={() => form.submit()}><Form form={form} /></Modal>
```

## 示例
```tsx
import { App, Button, Form, Input, Modal } from 'antd';
import { useState } from 'react';
export function RenameModal() {
  const { modal } = App.useApp();
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<{ name: string }>();
  const handleOk = async () => {
    await fetch('/api/rename', { method: 'POST', body: JSON.stringify(await form.validateFields()) });
    setOpen(false);
    modal.success({ title: '已保存' });
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>重命名</Button>
      <Modal title="重命名" open={open} onOk={handleOk} onCancel={() => setOpen(false)} afterOpenChange={(v) => !v && form.resetFields()}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="新名称" rules={[{ required: true, message: '请输入名称' }]}>
            <Input maxLength={32} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
```
