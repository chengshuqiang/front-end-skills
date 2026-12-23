---
skill: antd-mobile
title: Checkbox
category: 数据录入
names: [Checkbox]
summary: 多选控件，多项场景用 Checkbox.Group 统一受控管理选中集合
---

# `Checkbox`

> 返回目录：[index.md](../index.md)

## 用途
在一组选项里选择任意多个，例如「兴趣标签」「通知渠道」「协议同意」。单个 `Checkbox` 用于勾选 / 取消某一项，`Checkbox.Group` 用于成组多选并统一提交选中值数组。它是表单里表达「可多选」的标准控件。

## 何时使用 / 何时不用
- 用：多选列表（兴趣爱好、消息订阅类型）。
- 用：同意协议的单勾选（单个 `Checkbox`）。
- 用：带「全选」的批量选择列表。
- 用：选项较多且需要展示说明文案时（`Checkbox` 后面跟 `description` 之类的自定义内容）。
- 不用：互斥选择（只能选一个），改用 `Radio` 或 `Selector`。
- 不用：选项 3~8 个且希望视觉更醒目（筛选、偏好），改用 `Selector`。
- 不用：需要开关式即时生效的设置，改用 `Switch`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `Checkbox.Group` `value` | 选中值数组 | 受控，配 `onChange` 使用 |
| `Checkbox.Group` `onChange` | 数组变化回调 | 参数为新数组，必须新数组回写不要原地 `push` |
| `Checkbox.Group` `disabled` | 整组禁用 | 整组禁用时不要靠 `Toast` 解释，改为隐藏 |
| `Checkbox` `checked` / `defaultChecked` | 单项受控 / 非受控 | 组内由 `Group` 接管，不要再单独传 `checked` |
| `Checkbox` `indeterminate` | 半选态 | 用于「全选」：部分选中时显示半选 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则勾选框尺寸、选中色与点击热区全部异常。
2. 多选项一律用 `Checkbox.Group` 统一受控，禁止给每个子项各自维护 `useState`，否则无法一次拿到完整选中集合。
3. `onChange` 回写要用新数组（`[...prev, v]` / `prev.filter(...)`），原地 `push` 因引用未变不会触发渲染。
4. 单个 `Checkbox` 放在 `Form.Item` 内时，字段值类型是布尔；`Checkbox.Group` 在 `Form.Item` 内字段值是数组，两者校验规则不同。
5. 「全选」需要用 `indeterminate` 表达半选态，只靠 `checked` 会让用户误以为没选。
6. 点击区域要覆盖整行（`Checkbox` 的 `children` 一起可点），不要只让 20px 的方框可点。
7. 协议勾选如果拦截提交，要在提交时用 `Toast` 或字段校验提示，不要静默失败。

## 反例
```tsx
// 错误：每个子项各自维护 state，提交时拿不到完整数组；value 原地 push 不触发渲染
{items.map((it) => {
  const [checked, setChecked] = useState(false);   // 各存各的，无法统一提交
  return <Checkbox key={it} checked={checked} onChange={setChecked}>{it}</Checkbox>;
})}
```

## 示例
```tsx
import { Checkbox, List } from 'antd-mobile';
import { useState } from 'react';

const CHANNELS = [
  { value: 'sms', label: '短信通知', desc: '订单状态变更时发送短信' },
  { value: 'push', label: 'App 推送', desc: '活动与优惠提醒' },
  { value: 'email', label: '邮件通知', desc: '每周发送账单汇总' },
];

export function NotifySetting() {
  const [checked, setChecked] = useState<string[]>(['sms']);

  const allChecked = checked.length === CHANNELS.length;
  const halfChecked = checked.length > 0 && !allChecked;
  return (
    <List header="通知渠道">
      <List.Item
        extra={
          // 半选态用 indeterminate 表达
          <Checkbox
            checked={allChecked}
            indeterminate={halfChecked}
            onChange={(v) => setChecked(v ? CHANNELS.map((c) => c.value) : [])}
          >
            全选
          </Checkbox>
        }
      >
        通知方式
      </List.Item>

      <Checkbox.Group value={checked} onChange={(val) => setChecked(val)}>
        {CHANNELS.map((c) => (
          <List.Item key={c.value} description={c.desc}>
            <Checkbox value={c.value}>{c.label}</Checkbox>
          </List.Item>
        ))}
      </Checkbox.Group>
    </List>
  );
}
```
