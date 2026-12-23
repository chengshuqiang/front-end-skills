---
skill: antd-mobile
title: Form
category: 数据录入
names: [Form, Form.Item, Form.Header]
summary: 表单容器与字段校验，规则写在 rules，提交只走 onFinish
---

# `Form` / `Form.Item` / `Form.Header`

> 返回目录：[index.md](../index.md)

## 用途
移动端表单的统一容器：负责字段注册、值收集、校验触发与错误展示。`Form.Item` 用 `name` 绑定字段并用 `rules` 声明校验，错误提示由组件自动渲染在字段下方，业务代码不再写 `if` 判断提示。`Form` 的 `footer` 常放提交按钮，`Form.Header` 做分组标题。它是移动端录入页（地址、实名、提现）的骨架。

## 何时使用 / 何时不用
- 用：需要 2 个以上字段且存在必填 / 格式校验的录入页。
- 用：需要统一错误提示位置与提交按钮 loading 的表单。
- 用：需要字段联动（`dependencies` / `shouldUpdate`）或动态增删字段的表单。
- 不用：只有一个输入框，直接用 `Input` + 受控状态更轻。
- 不用：纯筛选条件面板（不需要提交校验），用 `Selector` / `Picker` + 受控状态即可。
- 不用：桌面端 `antd` 的 `Form` 与本站 `Form` 混用，`rules` 与布局属性不完全互通。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `form` | `useForm()` 返回的实例 | 需要外部重置 / 取值时传入 |
| `onFinish` | 校验通过后触发，参数为表单值 | 提交逻辑只写这里 |
| `onFinishFailed` | 校验失败回调 | 用于埋点或滚动到第一个错误字段 |
| `initialValues` | 初始值 | 异步回填要用 `form.setFieldsValue`，它只在首挂载生效 |
| `layout` | `horizontal` / `vertical` | 长标签与多行输入用 `vertical` |
| `footer` | 表单底部区域 | 放提交按钮，始终可见比滚到底可靠 |
| `Form.Item` `name` | 字段名，支持数组路径 | 必须与提交数据结构一致 |
| `Form.Item` `rules` | 校验规则数组 | 每条规则的 `message` 必写，否则是英文默认文案 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则校验错误文案的红色与字段间距样式失效。
2. 校验规则一律写在 `Form.Item` 的 `rules`，不要在提交函数里 `if` 判断后 `Toast`，两套提示会同时出现。
3. 提交按钮用 `type="submit"` 交给表单，`onClick` 不再发请求，否则校验未通过也会提交并可能触发两次。
4. 异步初始值（详情回填）在数据到达后调用 `form.setFieldsValue`，不要依赖 `initialValues` 变化。
5. 键盘遮挡是移动端表单第一大问题：聚焦时用 `visualViewport` 监听或滚动到可视区，不要用 `100vh` 固定布局。
6. 提交流程给按钮 `loading` 并在失败后复位，同时保留用户已填内容。
7. `Form.Item` 的 `name` 用数组路径表达嵌套（`['address', 'city']`），不要用字符串拼接 `address.city`。
8. 错误提示位置由 `Form.Item` 渲染，不要再用 `Toast` 提示"必填"，否则一次提交弹两条。

## 反例
```tsx
// 错误：校验写在提交函数里用 Toast 提示；按钮又绑 onClick 触发两次提交
<Form onFinish={submit}>
  <Form.Item name="phone" label="手机号"><Input /></Form.Item>
  <Button type="submit" onClick={submit}>提交</Button>
</Form>
```

## 示例
```tsx
import { Button, Form, Input, Toast, useForm } from 'antd-mobile';

interface AddressForm { name: string; phone: string }

export function AddressEdit() {
  const [form] = useForm<AddressForm>();

  // 只有校验通过才会进入 onFinish
  async function onFinish(values: AddressForm) {
    try {
      await api.saveAddress(values);
      Toast.show({ content: '保存成功', duration: 2000 });
    } catch {
      Toast.show({ content: '保存失败，请重试', duration: 2000 });
    }
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      footer={<Button block type="submit" color="primary" size="large">保存</Button>}
    >
      <Form.Item name="name" label="收货人" rules={[{ required: true, message: '请填写收货人' }]}>
        <Input placeholder="请输入姓名" clearable />
      </Form.Item>
      <Form.Item
        name="phone"
        label="手机号"
        rules={[
          { required: true, message: '请填写手机号' },
          { pattern: /^1\d{10}$/, message: '手机号格式不正确' },
        ]}
      >
        <Input placeholder="请输入手机号" type="tel" maxLength={11} clearable />
      </Form.Item>
    </Form>
  );
}
```
