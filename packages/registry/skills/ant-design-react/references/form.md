---
skill: ant-design-react
title: Form
category: 数据录入
names: [Form, Form.Item, Form.List, Form.ErrorList]
summary: 受控表单容器，由 Form.Item 统一托管字段值、校验与错误展示
---

# `Form` / `Form.Item` / `Form.List`

> 返回目录：[index.md](../index.md)

## 用途
把一组输入控件组织成可校验、可回填、可重置的数据结构。视觉上是带标签与错误文案的纵向或横向布局，字段值由 `Form.Item name` 统一托管，业务层只关心 `onFinish` 拿到的值对象。

## 何时使用 / 何时不用
- 用：需要校验（必填、格式、联动）的录入场景。
- 用：需要编辑回填、重置、部分取值（`getFieldsValue`）。
- 用：字段可动态增删（`Form.List`）。
- 不用：只有一个搜索框 → 用受控 `Input` + state 更轻。
- 不用：筛选项只是即时查询参数 → 用 state + URL 参数，不必套 Form。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `form` | `Form.useForm()` 返回的实例 | 必须传给 `<Form form={form}>` 才能外部调用 |
| `initialValues` | 初始值对象 | 只在首次挂载生效，异步数据用 `setFieldsValue` |
| `onFinish` / `onFinishFailed` | 校验通过/失败回调 | `onFinish` 只在全部通过时执行 |
| `Form.Item` 的 `name` | 字段名，支持 `['a', 'b']` 路径 | 不写 `name` 只做布局，不托管值 |
| `rules` | 校验规则数组 | `required` 必须配 `message`，否则报英文 |
| `Form.List` | 动态字段，`fields` + `add/remove` | `key` 用 `field.key`，不要用下标 |

## 使用规范
1. 具名导入 `import { Form } from 'antd'`，`Form.Item` 用属性访问，不深引 `antd/es/form/FormItem`。
2. 字段必须挂在 `Form.Item name` 下由它注入 `value/onChange`，外层再包一层转发会破坏值流转与校验。
3. `Form.useForm()` 的实例要通过 `<Form form={form}>` 绑定，否则 `validateFields` 抛「实例未连接」。
4. `initialValues` 只在首次挂载生效：接口回来后用 `form.setFieldsValue(data)`，或等数据就绪再渲染表单。
5. 弹窗/抽屉内表单配 `destroyOnHidden` 或 `preserve={false}`，避免二次打开残留旧值。
6. `Form.List` 的 `key` 用 `field.key`；长表单配 `scrollToFirstError` 定位第一个错误。

## 反例
```tsx
// 错误：Form.Item 外层自写 value/onChange 破坏托管；动态项用索引做 key
<Form.Item label="名称"><MyInput value={name} onChange={setName} /></Form.Item>
{items.map((item, i) => <Row key={i}>{item.name}</Row>)}
```

## 示例
```tsx
import { Button, Form, Input, InputNumber } from 'antd';

type Values = { name: string; budget: number };

export function ProjectForm({ onSubmit }: { onSubmit: (v: Values) => Promise<void> }) {
  const [form] = Form.useForm<Values>();
  return (
    <Form<Values> form={form} layout="vertical" scrollToFirstError
      initialValues={{ budget: 0 }} onFinish={onSubmit}>
      <Form.Item name="name" label="项目名称" rules={[{ required: true, message: '请输入名称' }]}>
        <Input maxLength={40} showCount />
      </Form.Item>
      <Form.Item name="budget" label="预算" rules={[{ type: 'number', min: 0, message: '不能为负' }]}>
        <InputNumber style={{ width: '100%' }} precision={2} />
      </Form.Item>
      <Button type="primary" htmlType="submit">提交</Button>
    </Form>
  );
}
```
