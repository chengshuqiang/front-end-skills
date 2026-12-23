---
skill: ant-design-x
title: Folder
category: 输入与附件
names: [Folder]
summary: 可折叠的目录树，用于展示知识库层级、附件文件夹等嵌套结构
---

# `Folder`

> Ant Design X（ant-design-x）· 分类：输入与附件
> 返回目录：[index.md](../index.md)

## 用途
把带层级的目录显示成可展开收起的树，用于知识库目录、项目附件文件夹。
它只负责层级呈现与展开态，选中后的业务动作由页面接管。
常出现在会话侧栏、附件选择弹层、引用来源面板。

## 何时使用 / 何时不用
- 用：目录有多层嵌套，需要逐级展开查看。
- 用：用户要挑一个目录或文件作为提问上下文。
- 用：附件按文件夹组织，需要显示每层文件数量。
- 不用：平铺的待上传文件用 `Attachments`，不需要树结构。
- 不用：单个文件回显用 `FileCard`，套树只会增加层级噪音。
- 不用：海量目录（上千节点）需要虚拟滚动与搜索，建议自研或选支持虚拟化的树组件。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `items` | 递归节点数组，项含 `key`、`title`（显示名）、`icon`、`children` | `key` 全局唯一，拼接父级路径避免重名冲突 |
| `collapsible` | 是否可折叠 | 只读展示可关掉，减少误操作 |
| 展开 / 选中回调 | 由组件在节点交互时抛出，入参含节点 key | 回调名与入参随版本不同，以安装版本为准 |
| `className` / `style` | 外层容器样式 | 容器需要有确定高度，否则展开后撑破布局 |

## 使用规范
1. 包在 `XProvider` 子树内，缩进与行高走主题 token，不要手写 `padding-left` 模拟层级。
2. `items` 用 `useMemo` 由原始目录数据派生，避免每次展开都重建整棵树。
3. 节点 `key` 用「父路径/名称」拼接，不同目录下的同名文件不能共用 key。
4. 首屏只加载前两层，展开时按需请求子节点，一次拉全量深层目录会卡住侧栏。
5. 展开态受控时由页面保存，切换会话后不要串用上一个会话的展开集合。
6. 目录名来自服务端时按纯文本渲染，不拼 HTML，避免名称里带标签被解析。
7. 选中节点要同步更新当前上下文提示（例如「已引用 3 个文件」），否则用户不知道选了什么。
8. 空目录与加载失败要有占位文案，不要只渲染一棵空树。

## 反例
```tsx
// 错误：key 只用文件名，两层同名文件会互相顶掉；且一次塞进全部深层节点
<Folder collapsible items={allFiles.map((f) => ({ key: f.name, title: f.name }))} />
```

## 示例
```tsx
import { Folder } from '@ant-design/x';
import { useMemo, useState } from 'react';

type Node = { path: string; name: string; children?: Node[] };

function toItems(nodes: Node[]): { key: string; title: string; children?: unknown[] }[] {
  return nodes.map((node) => ({
    key: node.path, // 用完整路径保证唯一
    title: node.name,
    children: node.children?.length ? toItems(node.children) : undefined,
  }));
}

export function KnowledgeFolder({ tree }: { tree: Node[] }) {
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const items = useMemo(() => toItems(tree.slice(0, 30)), [tree]);

  return (
    <Folder
      collapsible
      items={items}
      // 展开态由页面持有，切换会话时随会话重置
      expandedKeys={expandedKeys}
      onExpand={(keys: string[]) => setExpandedKeys(keys)}
    />
  );
}
```
