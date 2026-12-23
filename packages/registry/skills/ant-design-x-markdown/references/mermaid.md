---
skill: ant-design-x-markdown
title: Mermaid
category: 代码高亮与重型渲染
names: [Mermaid]
summary: 图表渲染器按需动态加载，仅在语法完整时渲染并保留原文兜底
---

# `Mermaid`

> 返回目录：[index.md](../index.md)

## 用途

把代码块里的图描述渲染成图形。这个渲染器体积大、解析成本高，还会在语法不完整时抛错，所以必须按需加载，并且只在语法闭合后渲染。流式期间围栏还没收尾，先展示原文或占位，等 `streaming` 关闭再出图。

## 何时使用 / 何时不用

**用**
- 回答会用 mermaid 围栏（三个反引号加 mermaid）给出流程图、时序图、状态图。
- 首屏包体积敏感，需要按内容出现再加载。
- 图形渲染失败时需要回退展示原始文本。

**不用**
- 只是代码示意，不需要出图：按普通代码块渲染更省。
- 图表需要交互（缩放、拖拽、全屏）：换成业务图表库更合适。
- 回答频繁出现小图且首屏就要展示：考虑预加载，避免每次都等懒加载。

## 关键 API

| 属性 / 映射 | 说明与取值 | 注意事项 |
| --- | --- | --- |
| 加载方式 | `lazy()` / 动态 `import()` | 不要静态引入首屏包 |
| 触发条件 | 内容出现 mermaid 围栏等受支持语法 | 用内容特征判断，不要全量预加载 |
| 输入 | 图描述源码字符串 | 只在语法闭合后传入 |
| 失败兜底 | 回退展示原始文本 | 不要留下报错占位块 |
| 唯一性 | 每个图表需要独立容器 id | 复用容器会互相覆盖 |
| 主题 | 跟随 antd token / `XProvider` | 切换主题需重建图表 |
| 其余 props | 以安装版本为准 | 高版本可能新增配置项 |

## 使用规范

1. 用动态 `import` 懒加载，并按内容特征判断是否加载，静态引入会明显拖慢首屏 TTI。
2. 流式期间不要渲染半截图表：围栏未闭合时反复解析会持续报错、容器 id 冲突，先渲染原文或占位骨架，`streaming` 关闭后再出图。
3. 渲染失败必须回退到原始文本，不要让错误块占满正文，也不要吞掉内容。
4. 同页多张图各自使用独立容器 id，复用同一个容器会出现后一张覆盖前一张。
5. 容器宽度用 `max-width: 100%`，图形渲染完成后高度会变，需要再触发一次滚动位置校正。
6. 主题跟随 antd token；深浅色切换要重建图表实例，只改 CSS 不会生效。
7. 不要渲染模型给出的任意 HTML 配置，安全相关的渲染选项按安装版本设置。

## 反例

```tsx
// 错误：静态引入，且流式期间就渲染半截图表
import { Mermaid } from '@ant-design/x-markdown';
<Mermaid content={code} />
```

## 示例

```tsx
import { lazy, Suspense } from 'react';

// 重型渲染器动态加载，不进首屏包；导出名与入参名以安装版本为准
const Mermaid = lazy(() =>
  import('@ant-design/x-markdown').then((m) => ({ default: m.Mermaid })),
);

export function MermaidBlock({ code, streaming }: { code: string; streaming: boolean }) {
  // 流式期间语法不完整，先展示原文，避免反复解析报错
  if (streaming) {
    return <pre className="md-code__pre">{code}</pre>;
  }

  return (
    <Suspense fallback={<div className="md-diagram-skeleton" aria-busy="true" />}>
      <Mermaid key={code} content={code} />
    </Suspense>
  );
}
```
