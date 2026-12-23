---
skill: ant-design-react
title: Drawer
category: 反馈
names: [Drawer]
summary: 从屏幕边缘滑出的面板，用于筛选、二级详情与字段较多的编辑表单
---

# `Drawer`

> 返回目录：[index.md](../index.md)

## 用途
不离开当前页面就展开一块较大的辅助区域：右侧筛选面板、行内「查看详情」、字段较多的编辑表单。视觉上是从视口边缘滑入的覆盖层，保留页面上下文。

## 何时使用 / 何时不用
- 用：筛选条件多，需要滚动与分组。
- 用：查看行内详情，不希望丢失列表滚动位置。
- 用：表单字段超过 8 个，`Modal` 里会挤。
- 不用：只需一句确认 → 用 `Popconfirm`。
- 不用：必须阻断的关键流程 → 用 `Modal` 或独立页面。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `open` | 是否显示，受控 | v5 用 `open`，旧 `visible` 已废弃 |
| `onClose` | 遮罩、关闭按钮触发 | 必须自己置 false |
| `placement` | `right` / `left` / `top` / `bottom` | 默认 `right` |
| `width` / `size` | 宽度像素或预设尺寸 | 小屏用百分比，别写死 1200 |
| `footer` | 底部操作区 | 表单类抽屉放保存按钮 |
| `destroyOnHidden` | 关闭后销毁内容 | 旧版名为 `destroyOnClose` |

## 使用规范
1. 具名导入 `import { Drawer } from 'antd'`，不要与 `Modal` 共用同一个开关状态。
2. 抽屉内表单开 `destroyOnHidden`，或在 `afterOpenChange(false)` 里 `form.resetFields()`。
3. `Form.useForm()` 需内容渲染后才可用，用 `forceRender` 或把 `<Form>` 提到外层。
4. 有未保存内容时在 `onClose` 里判断 dirty，再用 `modal.confirm` 做二次确认。
5. 宽度用 `Math.min(720, window.innerWidth * 0.9)`，固定宽度在移动端会溢出。
6. 内边距与背景色用 `paddingLG`、`colorBgElevated` 等 token，不要覆盖全局抽屉样式。

## 反例
```tsx
// 错误：关闭后未销毁内容，第二次打开仍是上一条记录的数据
<Drawer open={open} onClose={() => setOpen(false)}><EditForm record={record} /></Drawer>
```

## 示例
```tsx
import { Button, Drawer, Form, Input } from 'antd';
import { useState } from 'react';
export function EditDrawer({ record }: { record: { id: string; name: string } }) {
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<{ name: string }>();
  const submit = async () => {
    await fetch(`/api/items/${record.id}`, { method: 'PATCH', body: JSON.stringify(await form.validateFields()) });
    setOpen(false);
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>编辑</Button>
      <Drawer title="编辑" width={640} open={open} destroyOnHidden onClose={() => setOpen(false)}
        footer={<Button type="primary" onClick={submit}>保存</Button>}>
        <Form form={form} layout="vertical" initialValues={record}>
          <Form.Item name="name" label="名称" rules={[{ required: true, message: '请输入名称' }]}>
            <Input maxLength={32} showCount />
          </Form.Item>
        </Form>
      </Drawer>
    </>
  );
}
```
