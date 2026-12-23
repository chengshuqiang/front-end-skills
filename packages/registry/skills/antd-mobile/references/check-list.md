---
skill: antd-mobile
title: CheckList
category: 数据录入
names: [CheckList]
summary: 整行可点的可勾选列表，多选配 multiple，值由 value 与 onChange 受控
---

# `CheckList`

> 返回目录：[index.md](../index.md)

## 用途
把可选项渲染成整行可点的列表（左侧标题、右侧勾选图标），用于「设置项开关列表」「协议多选」「偏好勾选」这类选项带说明文字、需要较大点击区域的场景。它和 `Checkbox.Group` 的区别在于形态：`Checkbox` 是一排小方框，`CheckList` 是整行可点的列表项，更适合移动端手指操作。

## 何时使用 / 何时不用
- 用：选项需要副文案说明（如「接收营销短信」+ 说明）。
- 用：设置页里的一列勾选项。
- 用：多选但选项数 3~10 个，用列表比网格更清晰。
- 不用：一行内并排的少量选项（性别、状态），用 `Radio` / `Checkbox`。
- 不用：标签式多选筛选，用 `Selector`。
- 不用：需要单选且必须选一项的强互斥场景，用 `Radio.Group`，`CheckList` 不带单选语义约束。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `multiple` | 是否多选 | 不传即单选；多选时 `value` 是数组 |
| `value` | 当前选中值 | 受控；单选传字符串，多选传字符串数组 |
| `defaultValue` | 非受控初始值 | 与 `value` 二选一，不要同时用 |
| `onChange` | `(value) => void` | 拿到的是完整选中值，不是变化的单项 |
| `disabled` | 整组禁用 | 单条禁用写在 `CheckList.Item` 上 |
| `CheckList.Item` `value` | 该项的值 | 必填且在组内唯一 |
| `CheckList.Item` `prefix` | 自定义勾选图标 | 需要品牌化勾选样式时用 |
| `CheckList.Item` `description` | 副文案 | 文案长时整行高度自动增加 |

## 使用规范
1. 多选必须显式写 `multiple`，否则即使传数组也按单选处理，只能选中一个值。
2. `onChange` 给的是新值的完整集合，直接 `setState(value)` 即可，不要在里面再 `toggle` 一次，否则连点会互相抵消。
3. `CheckList.Item` 的 `value` 必须唯一且用业务枚举值，不要用下标或中文文案，文案改动会导致值失效。
4. 提交给接口时按后端契约转换：多选值数组要 `join(',')` 还是直传数组，取决于接口定义，不要在两处各自转换。
5. 选项较多时不要一次全渲染在首屏，用 `Collapse` 分组或分步展示，避免页面过长。
6. 勾选后需要立即提交的场景（设置项），要在 `onChange` 里先乐观更新、失败后回滚并给出 `Toast` 提示。
7. 与 `Form` 集成时用 `Form.Item` + `name` 托管，值由表单统一收集，不要在组件内再维护一份 state。

## 反例
```tsx
// 错误：多选却没写 multiple，只能选中一项
<CheckList value={selected} onChange={setSelected}>
  <CheckList.Item value="sms">接收短信</CheckList.Item>
  <CheckList.Item value="email">接收邮件</CheckList.Item>
</CheckList>

// 错误：onChange 里再次 toggle，与组件内部状态互相抵消
<CheckList multiple value={selected} onChange={(v) => setSelected(v.filter((i) => !selected.includes(i)))} />;
```

## 示例
```tsx
import { CheckList, Toast } from 'antd-mobile';
import { useState } from 'react';

interface NoticeSetting {
  value: string;
  title: string;
  description: string;
}

const options: NoticeSetting[] = [
  { value: 'sms', title: '短信通知', description: '订单状态变更时发送短信' },
  { value: 'email', title: '邮件通知', description: '每日汇总发送到企业邮箱' },
  { value: 'push', title: '应用内推送', description: '仅在打开应用时提示' },
];

export default function NoticePanel() {
  const [selected, setSelected] = useState<string[]>(['sms']);

  async function handleChange(next: string[]) {
    setSelected(next); // onChange 给的是完整新值，直接覆盖
    try {
      await api.saveNoticeChannels(next); // 数字/数组字段按接口契约透传
    } catch (error) {
      setSelected(selected); // 失败回滚到上一次
      Toast.show({ content: (error as Error).message });
    }
  }

  return (
    <CheckList multiple value={selected} onChange={handleChange}>
      {options.map((item) => (
        <CheckList.Item key={item.value} value={item.value} description={item.description}>
          {item.title}
        </CheckList.Item>
      ))}
    </CheckList>
  );
}
```
