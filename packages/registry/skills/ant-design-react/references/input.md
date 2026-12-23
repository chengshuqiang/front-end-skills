---
skill: ant-design-react
title: Input
category: 数据录入
names: [Input, Input.TextArea, Input.Search, Input.Password, Input.OTP]
summary: 单行与多行文本输入的统一入口，含搜索、密码与验证码等变体
---

# `Input`

> 返回目录：[index.md](../index.md)

## 用途
采集自由文本，例如名称、备注、搜索关键词。视觉上是带边框的输入域，聚焦时边框高亮，可挂前缀图标、后缀单位与字数计数器。多行、搜索、密码、验证码通过 `Input.TextArea` 等子组件区分形态。

## 何时使用 / 何时不用
- 用：需要用户自由输入的文本，长度不定。
- 用：需要前缀图标或后缀单位（金额、域名后缀）。
- 用：需要字数上限与实时统计（`showCount` 配 `maxLength`）。
- 不用：从固定选项里挑 → 用 `Select` 或 `Radio`。
- 不用：纯数值且需步进 → 用 `InputNumber`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` + `onChange(e)` | 受控值，取值 `e.target.value` | 两者必须成对，只给 `onChange` 无法输入 |
| `allowClear` | 右侧一键清空按钮 | 清空会触发 `onChange`，值为空串 |
| `showCount` + `maxLength` | 字数统计与输入上限 | 需成对使用，单独 `showCount` 无意义 |
| `prefix` / `suffix` | 前后缀图标或单位 | 传节点；`suffix` 会挤占可输入宽度 |
| `onPressEnter` | 回车回调 | 表单内回车会连带提交，必要时 `preventDefault` |
| `Input.Search` 的 `onSearch` | 点击按钮或回车触发 | 与 `onChange` 并存，防抖需自行处理 |

## 使用规范
1. 具名导入 `import { Input } from 'antd'`，变体用 `Input.Search` 属性访问，不深引 `antd/es/input/Search`。
2. 受控必须成对写 `value` 与 `onChange`，只写 `onChange` 会告警且输入框表现为只读。
3. 在 `Form.Item` 内不要再手传 `value/onChange`，会覆盖表单注入的 props 导致值不更新。
4. 服务端搜索不要直接绑 `onSearch` 的实时输入，只在回车/点击时查，或自己加防抖。
5. `maxLength` 只拦用户键入，程序赋值与粘贴仍可能超长，提交前再校验一次长度。
6. 密码框用 `visibilityToggle` 控制可见性，敏感字段不要开 `showCount` 暴露长度。

## 反例
```tsx
// 错误：只给 onChange 不给 value，输入框只读；Form.Item 内又手绑 onChange 覆盖托管
<Input onChange={(e) => setName(e.target.value)} />
<Form.Item name="phone"><Input onChange={onPhoneChange} /></Form.Item>
```

## 示例
```tsx
import { Input } from 'antd';
import { useState } from 'react';

export function KeywordSearch({ onSearch }: { onSearch: (kw: string) => void }) {
  const [kw, setKw] = useState('');
  return (
    <Input.Search
      value={kw}
      allowClear
      placeholder="订单号 / 手机号"
      onChange={(e) => setKw(e.target.value)}
      onSearch={(value) => onSearch(value.trim())}
    />
  );
}
```
