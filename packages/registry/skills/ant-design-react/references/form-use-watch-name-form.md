---
skill: ant-design-react
title: Form.useWatch(name, form)
category: hooks / 实例 API / 图标
names: [Form.useWatch(name, form)]
summary: 监听表单单个字段值驱动联动，替代手写 onValuesChange
---

# `Form.useWatch(name, form)`

> 返回目录：[index.md](../index.md)

## 用途
订阅某个字段的当前值并触发重渲染，用于字段联动，例如「类型选了企业才显示税号」。视觉上不渲染元素，但决定哪些字段会被挂载。

## 何时使用 / 何时不用
- 用：一个字段的值决定另一个字段是否显示/是否必填。
- 用：需要把字段值同步到表单外的区域（预览、统计）。
- 用：需要根据字段值做联动清空。
- 不用：只在提交时取值 → 用 `onFinish` 的参数。
- 不用：需要监听整个表单 → 用 `Form` 的 `onValuesChange`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `Form.useWatch(name, form)` | 返回字段当前值 | `name` 支持路径数组 |
| `Form.useWatch([], form)` | 返回整表单值对象 | 每次任意字段变化都重渲染，谨慎用 |
| `{ form, preserve: true }` | 字段卸载后仍保留值 | 需要记住旧值时才开 |
| `name` 为 `undefined` | 返回整体或报错 | 必须传有效字段名 |

## 使用规范
1. 具名导入 `import { Form } from 'antd'`，调用形式是 `Form.useWatch('type', form)`，不能脱离实例。
2. 第二参数必须是同一份 `Form.useForm()` 返回的实例，传新建实例会读到 `undefined`。
3. 联动清空在 `useEffect` 里做并加前置判断，否则初始渲染就会把合法值清掉。
4. 不要在 `useWatch` 的值上再 `setFieldsValue` 同一个字段，会形成更新循环与重复渲染。
5. 监听大对象或整表单（`[]`）会显著增加渲染次数，尽量只监听单个字段。
6. `preserve` 默认 `false`：字段被隐藏后值会被丢弃，需要保留提交时显式设 `preserve: true`。

## 反例
```tsx
// 错误：useWatch 传了新建实例，永远拿到 undefined；隐藏字段没设 preserve 导致提交丢值
const value = Form.useWatch('type', Form.useForm());
```

## 示例
```tsx
import { Form, Input, Radio } from 'antd';

type Values = { kind: 'person' | 'company'; taxNo?: string; idCard?: string };

export function EntityForm() {
  const [form] = Form.useForm<Values>();
  const kind = Form.useWatch('kind', form);

  return (
    <Form form={form} layout="vertical" initialValues={{ kind: 'person' }}>
      <Form.Item name="kind" label="主体类型">
        <Radio.Group options={[{ label: '个人', value: 'person' }, { label: '企业', value: 'company' }]} />
      </Form.Item>
      {kind === 'company' ? (
        <Form.Item name="taxNo" label="税号" rules={[{ required: true, message: '请输入税号' }]}>
          <Input />
        </Form.Item>
      ) : (
        <Form.Item name="idCard" label="身份证号" preserve={false}>
          <Input />
        </Form.Item>
      )}
    </Form>
  );
}
```
