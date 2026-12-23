---
skill: ant-design-react
title: Form.useForm()
category: hooks / 实例 API / 图标
names: [Form.useForm()]
summary: 获取表单实例，用于在组件内触发校验、读写字段值与重置表单
---

# `Form.useForm()`

> 返回目录：[index.md](../index.md)

## 用途
在组件内创建并持有表单实例，用命令式 API 做校验、赋值、取值与重置。视觉上不渲染任何元素，但决定表单能否被外部按钮与副作用驱动。

## 何时使用 / 何时不用
- 用：需要在 `onFinish` 之外主动校验（点「下一步」时校验当前段）。
- 用：接口数据回来后回填表单（`setFieldsValue`）。
- 用：关闭抽屉前重置（`resetFields`）。
- 不用：只在提交时取值 → 直接用 `onFinish` 的参数即可。
- 不用：字段值要驱动外部 UI → 用 `Form.useWatch` 或 `shouldUpdate`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `useForm<Values>()` | 创建实例，泛型约束字段类型 | 必须传给 `<Form form={form}>` |
| `validateFields(names?)` | 校验并返回 Promise | 未通过时 Promise reject，需 catch |
| `setFieldsValue(values)` | 批量赋值并触发表单更新 | 只合并不重置其他字段 |
| `resetFields(names?)` | 重置为 `initialValues` | 异步初值未就绪时会重置成旧值 |

## 使用规范
1. 具名导入 `import { Form } from 'antd'`，`const [form] = Form.useForm<T>()` 解构出实例。
2. 实例必须绑定到 `<Form form={form}>`，否则调用 `validateFields` 会抛「实例未连接」。
3. `validateFields` 失败会 reject，务必 `try/catch`，否则控制台出现未捕获的 Promise 错误。
4. `setFieldsValue` 是合并语义，切换编辑对象时先 `resetFields()` 再赋值，避免残留上一条数据的字段。
5. 组件卸载后不要再调用实例方法，异步回调里用 `form.isFieldTouched` 之外还要判 `alive` 标志。
6. `Form.useForm` 与 `Form.useWatch` 配合时注意循环：不要在 watch 的回调里再给同一个字段赋值。

## 反例
```tsx
// 错误：实例没有绑定到 Form，validateFields 会抛错；校验失败没 catch 产生未捕获异常
const [form] = Form.useForm();
<Form><Input /></Form>
form.validateFields().then(save);
```

## 示例
```tsx
import { Button, Form, Input, Space } from 'antd';
type Values = { name: string; code: string };
export function StepForm({ onDone }: { onDone: (v: Values) => void }) {
  const [form] = Form.useForm<Values>();
  return (
    <Form form={form} layout="vertical" initialValues={{ name: '', code: '' }}>
      <Form.Item name="name" label="名称" rules={[{ required: true, message: '请输入名称' }]}>
        <Input />
      </Form.Item>
      <Form.Item name="code" label="编码"><Input /></Form.Item>
      <Space>
        <Button type="primary" onClick={async () => {
          try {
            onDone(await form.validateFields(['name']));
          } catch {
            // 校验失败由 Form 展示错误文案
          }
        }}>下一步</Button>
        <Button onClick={() => form.resetFields()}>重置</Button>
      </Space>
    </Form>
  );
}
```
