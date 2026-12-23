---
skill: antd-mobile
title: Input
category: 数据录入
names: [Input]
summary: 单行文本输入，clearable 提供清除，type 唤起对应软键盘
---

# `Input`

> 返回目录：[index.md](../index.md)

## 用途
移动端单行输入框，覆盖文本、手机号、密码、数字等输入类型。它统一了输入框的高度、字号与清除按钮行为，并通过 `clearable` 提供一键清空。配合 `type` 可以唤起数字、电话、邮箱等对应软键盘，减少用户切换键盘的成本。是 `Form.Item` 内部最常见的输入控件。

## 何时使用 / 何时不用
- 用：表单里的单行字段（姓名、手机号、验证码、金额）。
- 用：需要一键清空的输入场景，开 `clearable`。
- 用：金额、数量等数字输入，`type="number"` 并配合 `Form.Item` 校验。
- 用：只读字段点击弹层选择（`readOnly` + `onClick`）。
- 不用：多行长文本，改用 `TextArea`。
- 不用：密码分格输入，改用 `PasswordInput`。
- 不用：桌面端 `antd` 的 `Input` 与本站混用，边框与清除按钮行为不一致。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` / `onChange` | 受控值 | 在 `Form.Item` 内由表单接管，不要自己再存一份 |
| `type` | `text` / `number` / `tel` / `password` / `email` 等 | 按语义选择以唤起正确键盘 |
| `clearable` | 是否显示清除按钮 | 与 `onClear` 配合；搜索类输入建议开启 |
| `onClear` | 清除回调 | 清除后要同步重置搜索结果 |
| `maxLength` | 最大长度 | 手机号 11、验证码 6，必须显式限制 |
| `onEnterPress` | 回车 / 完成键回调 | 用于「输入完成后提交」的场景 |
| `readOnly` | 只读 | 只读且需要弹层选择时用它 + `onClick` |
| `onFocus` / `onBlur` | 焦点事件 | 用于键盘遮挡时滚动到可视区 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则输入框字号、内边距与清除图标样式异常（iOS 字号小于 16px 还会触发聚焦自动放大）。
2. 在 `Form.Item` 内不要再给 `Input` 传 `value` / `onChange`，会覆盖表单注入的受控逻辑导致值不更新。
3. 输入区被键盘遮挡时监听 `visualViewport` 的 `resize`/`scroll` 或聚焦后 `scrollIntoView`，不要用 `100vh` 硬撑。
4. 手机号、验证码必须设 `maxLength` 并用 `type` 唤起数字键盘，只靠校验拦不住超长内容。
5. 不要在 `onChange` 里直接发请求；搜索场景需防抖（≥300ms）或改为 `onEnterPress` 触发。
6. 清除按钮的显隐时机与焦点相关，细粒度行为以安装版本为准；需要常驻清除按钮时自行控制。
7. 只读 + 点击弹层选择（如城市）用 `readOnly` 而非 `disabled`，`disabled` 的字段不会被表单提交。
8. 密码字段用 `type="password"` 并关闭自动大写与语音输入，避免明文进入输入法记忆。

## 反例
```tsx
// 错误：在 Form.Item 内自己维护 value/onChange，表单值永远不更新；每次输入都发请求
<Form.Item name="keyword">
  <Input value={kw} onChange={(v) => { setKw(v); search(v); }} />
</Form.Item>
```

## 示例
```tsx
import { Button, Form, Input, useForm } from 'antd-mobile';

export function PhoneField() {
  const [form] = useForm<{ phone: string }>();

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={(v) => api.save(v)}
      footer={<Button block type="submit" color="primary">下一步</Button>}
    >
      <Form.Item
        name="phone"
        label="手机号"
        rules={[
          { required: true, message: '请填写手机号' },
          { pattern: /^1\d{10}$/, message: '手机号格式不正确' },
        ]}
      >
        {/* tel 唤起数字键盘；maxLength 限制长度；clearable 一键清空 */}
        <Input
          placeholder="请输入手机号"
          type="tel"
          maxLength={11}
          clearable
          onEnterPress={() => form.submit()}   // 输完直接提交
        />
      </Form.Item>
    </Form>
  );
}
```
