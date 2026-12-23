---
skill: antd-mobile
title: TextArea
category: 数据录入
names: [TextArea]
summary: 多行文本输入，autoSize 自适应高度并用 showCount 给字数提示
---

# `TextArea`

> 返回目录：[index.md](../index.md)

## 用途
多行文本输入控件，用于备注、评价、反馈、地址详情等需要输入一段文字的场景。它支持固定行数或随内容自动增高（`autoSize`），并通过 `showCount` 与 `maxLength` 给用户明确的字数边界，避免超出后端限制导致提交失败。常与 `Form.Item` 配合。

## 何时使用 / 何时不用
- 用：订单备注、售后说明、意见反馈等长文本录入。
- 用：评价内容需要限制字数并实时提示（`showCount`）。
- 用：地址详情等会换行输入的字段。
- 不用：单行字段（姓名、手机号），改用 `Input`。
- 不用：富文本编辑（需要加粗、插图），改用专门的富文本编辑器。
- 不用：需要限制的是「行数」而不是字符数，用普通容器 + 滚动更合适。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` / `onChange` | 受控值 | 在 `Form.Item` 内由表单接管 |
| `rows` | 初始显示行数 | 常设 2~4；与 `autoSize` 同时使用时以自适应为准 |
| `autoSize` | 是否随内容自动增高 | 布尔值（对象式参数以安装版本为准）；必须配 `maxHeight` 上限 |
| `maxLength` | 最大字符数 | 必须显式给，避免提交超限 |
| `showCount` | 是否显示字数统计 | 长文本必须开启，让用户知道还剩多少 |
| `placeholder` | 占位文案 | 写明填写要求，减少无效输入 |
| `onFocus` / `onBlur` | 焦点事件 | 用于键盘遮挡时滚动到可视区 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则多行输入的字号与内边距不生效，iOS 上小字号还会触发聚焦缩放。
2. `maxLength` 必填且与后端限制一致，只在前端校验无法阻止用户粘贴超长文本。
3. `autoSize` 必须同时给 `maxHeight` 上限，否则长文本会把输入框撑到整屏，用户滚动时看不到提交按钮。
4. 输入区在页面底部时，键盘弹起会遮挡，需监听 `visualViewport` 调整容器高度或把输入区滚动到可视区。
5. `showCount` 与 `maxLength` 同时使用时文案要统一（「x/200」），不要再用额外提示重复字数。
6. 在 `Form.Item` 内不要再传 `value` / `onChange`，会覆盖表单注入的受控逻辑。
7. 提交前不必再手动截断文本，依赖 `maxLength` 即可；若后端限制更小，要在提交前做一次裁剪并提示。
8. 长文本不要每次输入都触发校验或自动保存请求，改为失焦或防抖触发。

## 反例
```tsx
// 错误：没有 maxLength，长文本超限提交失败；autoSize 无上限把输入框撑满整屏
<TextArea placeholder="请输入" autoSize showCount />
```

## 示例
```tsx
import { Button, Form, TextArea, Toast, useForm } from 'antd-mobile';

const MAX = 200;

export function FeedbackForm() {
  const [form] = useForm<{ content: string }>();

  async function onFinish(values: { content: string }) {
    await api.feedback(values);
    Toast.show({ content: '感谢反馈', duration: 2000 });
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      footer={<Button block type="submit" color="primary" size="large">提交</Button>}
    >
      <Form.Item
        name="content"
        label="问题描述"
        rules={[
          { required: true, message: '请填写问题描述' },
          { min: 5, message: '至少填写 5 个字，便于我们定位问题' },
        ]}
      >
        <TextArea
          placeholder="请描述你遇到的问题，越详细越好"
          maxLength={MAX}
          showCount
          autoSize                                  // 随内容增高
          rows={3}
          style={{ maxHeight: 140, overflowY: 'auto' }}  // 必须有上限，避免撑满整屏
        />
      </Form.Item>
    </Form>
  );
}
```
