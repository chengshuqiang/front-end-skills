---
skill: ant-design-react
title: Form.Item.useStatus()
category: hooks / 实例 API / 图标
names: [Form.Item.useStatus()]
summary: 在自定义受控控件内部读取所属 Form.Item 的校验状态与错误信息
---

# `Form.Item.useStatus()`

> 返回目录：[index.md](../index.md)

## 用途
在自定义控件（如自研上传、组合输入）内部拿到所在 `Form.Item` 的校验状态，用来渲染自己的错误样式与提示。视觉上不渲染元素，只返回状态与错误列表。

## 何时使用 / 何时不用
- 用：自研控件需要与 `Form` 的错误态样式保持一致。
- 用：需要在控件内部展示错误文案（`Form.ErrorList`）。
- 用：需要根据校验状态改变控件外观（红框、警告图标）。
- 不用：普通 antd 控件 → 它们已内置，不必重复处理。
- 不用：只想读字段值 → 用 `Form.useWatch`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `Form.Item.useStatus()` | 返回 `{ status, errors, warnings, hasFeedback }` | 必须在 `Form.Item` 子树内调用 |
| `status` | `success` / `error` / `warning` / `validating` | 未在 `Form.Item` 内时为 `undefined` |
| `errors` | 错误文案数组 | 空数组表示无错误 |
| `warnings` | 警告文案数组 | 与 `errors` 分开处理 |
| `Form.ErrorList` | 渲染错误列表的组件 | 需要显式传入 `errors` |

## 使用规范
1. 从 `Form.Item` 上取 hook：`import { Form } from 'antd'` 后用 `Form.Item.useStatus()`。
2. 必须在 `<Form.Item>` 的子组件内部调用，脱离上下文时返回 `undefined`，所有字段访问都要判空。
3. 自定义控件仍要接收 `value/onChange` 并透传，`Form.Item` 注入的 props 不能被拦截。
4. 错误文案用 `Form.ErrorList` 渲染，保证字号与间距与原生控件一致。
5. 深色主题下的红框用 `theme.useToken()` 的 `colorErrorBorder`，不要写死 `#ff4d4f`。
6. 不要在自定义控件里再次调用 `validateFields`，会与 `Form` 自身的校验时机冲突。

## 反例
```tsx
// 错误：在 Form.Item 外层调用 useStatus，拿到 undefined 后直接访问 errors[0] 报错
const { errors } = Form.Item.useStatus();
return <span>{errors[0]}</span>;
```

## 示例
```tsx
import { Form, Input } from 'antd';
function CodeInput({ value, onChange }: { value?: string; onChange?: (v: string) => void }) {
  const { status, errors } = Form.Item.useStatus();
  return (
    <div>
      <Input
        value={value}
        style={{ borderColor: status === 'error' ? '#ff4d4f' : undefined }}
        onChange={(e) => onChange?.(e.target.value.toUpperCase())}
      />
      {errors.length > 0 && <Form.ErrorList errors={errors} />}
    </div>
  );
}
export function CodeForm() {
  return (
    <Form layout="vertical">
      <Form.Item name="code" label="邀请码" rules={[{ required: true, len: 6, message: '请输入 6 位邀请码' }]}>
        <CodeInput />
      </Form.Item>
    </Form>
  );
}
```
