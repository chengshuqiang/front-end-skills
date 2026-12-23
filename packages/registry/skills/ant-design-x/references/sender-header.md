---
skill: ant-design-x
title: Sender.Header
category: 输入与附件
names: [Sender.Header]
summary: Sender 顶部可展开的配置条，承载模型选择、联网开关等发送前参数
---

# `Sender.Header`

> Ant Design X（ant-design-x）· 分类：输入与附件
> 返回目录：[index.md](../index.md)

## 用途
输入区上方那条可展开的配置区域，用来放模型选择、联网开关、温度等发送前参数。
它只是容器与展开交互，真正的取值由页面状态持有并在请求时读取。
挂在 `Sender` 的 `header` 上，与输入框共享一整块视觉。

## 何时使用 / 何时不用
- 用：一次提问需要附带模型、是否联网、知识库范围等参数。
- 用：配置项较多，展开才显示，收起时不占输入区高度。
- 用：需要在会话级别展示当前模型，让用户随时切换。
- 不用：只有一个全局固定模型时把标签放在 `Sender` 的 `prefix`，不必展开。
- 不用：需要在生成中修改参数并立即接管请求时，改用会话级设置面板并禁用修改。
- 不用：放系统提示词编辑等长表单，Header 高度有限，应放到独立抽屉。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `title` | 收起状态显示的标题文案 | 写清当前配置摘要，如「联网搜索 · 已开启」 |
| `open` | 受控展开态 | 受控时必须同时给 `onOpenChange` |
| `onOpenChange` | 展开/收起回调 | 收起时不要让表单值丢失 |
| `forceRender` | 收起时是否保留子树渲染 | 需要保留表单实例时开启 |
| `children` | 配置内容，通常放 `Select`、`Switch` | 只放轻量控件，避免长表单 |

## 使用规范
1. 包在 `XProvider` 子树内，展开区背景与描边走主题 token，不要覆盖 `ant-*` class。
2. 配置值放在页面级状态，请求时由 `useXAgent` 的 `request` 读取最新值，避免闭包拿到旧配置。
3. `open` 受控时显隐由页面决定，会话切换要复位或按会话读取，不要跨会话沿用。
4. 生成中（`isRequesting`）禁用参数修改，或明确提示「改动将在下一次提问生效」。
5. 切换模型意味着上下文能力可能变化，提示用户是否需要清空历史。
6. `title` 要能反映当前选择，收起后用户仍能看出用的是哪个模型。
7. 配置项控件都要有可读标签，`Switch` 不能只靠开合位置表达含义。
8. 不要在 Header 内部直接发请求，它只负责收集参数。

## 反例
```tsx
// 错误：配置值只存在 Header 内部，request 闭包里拿到的永远是初始值
<Sender
  header={<Sender.Header title="设置"><Switch onChange={(v) => (webSearch = v)} /></Sender.Header>}
  onSubmit={(text) => agent.request({ message: text })}
/>
```

## 示例
```tsx
import { Sender } from '@ant-design/x';
import { Select, Switch } from 'antd';
import { useRef, useState } from 'react';

const MODELS = [
  { value: 'fast', label: '快速模型' },
  { value: 'deep', label: '深度推理' },
];

export function ChatSender({ onSubmit }: { onSubmit: (text: string, model: string, web: boolean) => void }) {
  const [text, setText] = useState('');
  const [model, setModel] = useState('fast');
  const [web, setWeb] = useState(true);
  const [open, setOpen] = useState(false);
  // 用 ref 保证提交时读到最新配置，避免闭包旧值
  const configRef = useRef({ model, web });
  configRef.current = { model, web };

  return (
    <Sender
      value={text}
      onChange={setText}
      placeholder="输入问题，回车发送"
      header={
        <Sender.Header
          title={`${MODELS.find((m) => m.value === model)?.label} · 联网${web ? '开启' : '关闭'}`}
          open={open}
          onOpenChange={setOpen}
        >
          <Select value={model} onChange={setModel} options={MODELS} aria-label="选择模型" />
          <Switch checked={web} onChange={setWeb} checkedChildren="联网" unCheckedChildren="离线" />
        </Sender.Header>
      }
      onSubmit={(value) => {
        if (!value.trim()) return;
        const { model: m, web: w } = configRef.current;
        onSubmit(value, m, w);
        setText('');
      }}
    />
  );
}
```
