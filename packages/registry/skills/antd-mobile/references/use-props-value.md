---
skill: antd-mobile
title: usePropsValue
category: 命令式 API
names: [usePropsValue, useMutationObserver]
summary: 组件内部实现用的受控封装 hook，业务代码禁止直接依赖
---

# `usePropsValue` / `useMutationObserver`

> 返回目录：[index.md](../index.md)

## 用途
`antd-mobile` 内部用于统一「受控 / 非受控」两种模式的工具 hook：`usePropsValue` 把 `value` / `defaultValue` / `onChange` 三件套收敛成一个 `[state, setState]`，`useMutationObserver` 用于监听 DOM 变化（如尺寸、属性变动）。它们只在组件库内部实现里使用，不属于对外 API。列出它们是为了明确「业务侧不要依赖」这条边界。

## 何时使用 / 何时不用
- 用：几乎不用。这是库内部实现细节，业务侧不应导入。
- 用（仅限库作者）：在自定义组件里实现受控 / 非受控兼容时借用同样的模式（自己实现一份）。
- 不用：业务代码里 `import { usePropsValue } from 'antd-mobile'`，属于内部模块，升级可能移除或改签名。
- 不用：用它替代 `useState` 管理普通状态，语义不符且增加耦合。
- 不用：用 `useMutationObserver` 监听业务 DOM 变化做响应式布局，改用 `ResizeObserver` 或 CSS 媒体查询。
- 不用：从深层路径（`antd-mobile/es/utils/...`）导入任何内部工具。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `usePropsValue({ value, defaultValue, onChange })` | 返回 `[state, setState]` | 内部实现细节，签名以安装版本为准 |
| `setState` 的行为 | 更新内部状态并触发 `onChange` | 受控模式下以外部 `value` 为准 |
| `useMutationObserver(ref, callback, options)` | 监听目标节点的 DOM 变化 | 内部实现细节，参数以安装版本为准 |
| 导出位置 | 组件库内部模块 | 不在公开 API 文档承诺范围内 |

## 使用规范
1. 业务代码禁止导入这两个 hook，它们是内部实现；需要受控逻辑时自己写一份 `useControllableValue`（约 15 行）。
2. 入口引入 `antd-mobile/es/global` 与内部 hook 无关，但内部 hook 的行为依赖组件库版本，升级前无法预期影响。
3. 不要从 `antd-mobile/es/**` 深层路径取任何工具函数，内部目录结构在次版本升级中就可能变化。
4. 需要监听 DOM 尺寸变化做自适应，用 `ResizeObserver`；需要监听可见性，用 `IntersectionObserver`，都是浏览器原生能力。
5. 需要「受控 + 非受控」兼容的自研组件，遵循约定：传 `value` 即受控（不维护内部状态），传 `defaultValue` 即非受控。
6. 不要把内部 hook 的返回结构写进团队规范文档，它会随版本漂移，形成错误依赖。
7. 排查组件库问题时可以读内部实现理解行为，但修复应通过公开 API 完成。

## 反例
```tsx
// 错误：从内部路径导入 hook，升级 antd-mobile 后可能直接构建失败
import { usePropsValue } from 'antd-mobile/es/utils/use-props-value';

const [state, setState] = usePropsValue({ value, defaultValue, onChange });
```

## 示例
```tsx
// 业务侧自行实现受控 / 非受控兼容，不依赖组件库内部 hook
import { useCallback, useState } from 'react';

function useControllableValue<T>(props: {
  value?: T;
  defaultValue?: T;
  onChange?: (v: T) => void;
}) {
  const isControlled = props.value !== undefined;
  const [inner, setInner] = useState<T | undefined>(props.defaultValue);

  const setValue = useCallback(
    (next: T) => {
      if (!isControlled) setInner(next);   // 非受控才更新内部状态
      props.onChange?.(next);              // 两种模式都通知外部
    },
    [isControlled, props.onChange],
  );

  return [isControlled ? (props.value as T) : (inner as T), setValue] as const;
}

// 使用：传 value 即受控，只传 defaultValue 即非受控
export function TagInput(props: { value?: string; defaultValue?: string; onChange?: (v: string) => void }) {
  const [value, setValue] = useControllableValue<string>(props);
  return <input value={value ?? ''} onChange={(e) => setValue(e.target.value)} />;
}
```
