---
skill: antd-mobile
title: Button
category: 通用
names: [Button]
summary: 用 color、fill、size、block 表达操作层级，提交按钮加 loading 防重复点击
---

# `Button`

> 返回目录：[index.md](../index.md)

## 用途
移动端页面里承载「主操作 / 次操作 / 危险操作」的标准按钮，覆盖整行提交、行内小按钮、带图标按钮等形态。通过 `color`（语义色）与 `fill`（实心 / 描边 / 无底）组合表达视觉层级，避免每个页面自定义主色。点击后需要异步等待时由 `loading` 接管交互，防止重复提交。

## 何时使用 / 何时不用
- 用：表单底部整行提交（`block` + `color="primary"`）、列表行的次级快捷操作（`size="mini"` + `fill="outline"`）、危险操作（`color="danger"`，配合 `Dialog.confirm`）。
- 用：需要与 `Form` 联动的提交按钮，写在 `Form` 内部并用 `type="submit"`。
- 用：需要图标加文案的组合，`icon` 传 `antd-mobile-icons` 的图标节点。
- 不用：整屏只有一个「进入下一页」的入口时优先用 `List.Item` 带 `arrow`，按钮视觉过重。
- 不用：把 `Button` 当纯文本链接（`fill="none"` 也要保证可点击区域不小于 44px），文案型跳转改用 `List.Item` 或 `a`。
- 不用：桌面端 `antd` 的 `Button` 与本站点 `Button` 同页混用，两套尺寸与圆角规范冲突。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `color` | `default` / `primary` / `success` / `warning` / `danger`，也可传自定义色值 | 默认 `default`；品牌色统一在 `ConfigProvider` 的 `--adm-color-primary` 覆盖 |
| `fill` | `solid` / `outline` / `none` | 默认 `solid`；`outline` 用于次要操作，`none` 用于轻量文字按钮 |
| `size` | `mini` / `small` / `middle` / `large` | 列表行内用 `mini`，表单底部用 `large`，避免逐页写 CSS |
| `block` | 是否块级占满一行 | 表单提交按钮开启，否则移动端宽度不统一 |
| `loading` / `loadingText` | 加载态与加载中文案 | 必须与请求状态绑定，不要只在点击时置 true 后忘记复位 |
| `disabled` | 禁用 | 表单未填完用 `disabled` 而非点击后提示 |
| `onClick` | 点击回调 | 与 `type="submit"` 同时使用时不要在 `onClick` 里再发一次请求 |

## 使用规范
1. 入口文件引入一次 `import 'antd-mobile/es/global'`，否则按钮的点击态、波纹、圆角变量全部缺失。
2. 主色只改 `--adm-color-primary`（`ConfigProvider` 的 `theme`），禁止写 `.adm-button { background: ... }` 覆盖内部类名。
3. 表单提交按钮写在 `Form` 内部并用 `type="submit"`，提交逻辑只放在 `Form` 的 `onFinish`，`onClick` 不再触发请求，否则校验未通过也会提交。
4. 同一屏内 `color="primary"` 实心按钮不超过一个，两个实心主按钮会让用户无法判断主路径。
5. 危险按钮不要直接执行删除，必须先走 `Dialog.confirm`，确认回调里返回 Promise 以让按钮自动 loading。
6. 固定底部的操作条要包一层容器并加 `padding-bottom: env(safe-area-inset-bottom)`，否则 iPhone 手势条会压住按钮。
7. 按钮若在 `SwipeAction` 或 `List.Item` 行内，注意父级 `onClick` 会一起触发，必要时在按钮 `onClick` 里 `e.stopPropagation()`。

## 反例
```tsx
// 错误：自定义 CSS 改主色 + 在 onClick 里再提交一次，表单校验形同虚设
<Button style={{ background: '#1677ff' }} onClick={submit}>提交</Button>
```

## 示例
```tsx
import { Button, Dialog, Form, Input, Toast } from 'antd-mobile';

export function WithdrawForm() {
  async function onFinish(values: { amount: string }) {
    // 只在 onFinish 里提交，校验已通过
    await api.withdraw(values.amount);
    Toast.show({ content: '已提交', duration: 2000 });
  }

  return (
    <Form
      footer={
        <Button block type="submit" color="primary" size="large">
          提交申请
        </Button>
      }
      onFinish={onFinish}
    >
      <Form.Item name="amount" label="金额" rules={[{ required: true, message: '请输入金额' }]}>
        <Input placeholder="请输入提现金额" type="number" clearable />
      </Form.Item>

      {/* 危险操作走二次确认，确认回调返回 Promise 自动 loading */}
      <Button
        block
        color="danger"
        fill="outline"
        onClick={() => Dialog.confirm({
          content: '确认撤销本次申请？撤销后需重新提交',
          onConfirm: async () => {
            await api.cancel();
            Toast.show({ content: '已撤销', duration: 2000 });
          },
        })}
      >
        撤销申请
      </Button>
    </Form>
  );
}
```
