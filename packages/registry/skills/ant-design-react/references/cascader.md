---
skill: ant-design-react
title: Cascader
category: 数据录入
names: [Cascader]
summary: 多级联动选择器，用于省市区、商品类目等树形但需逐级展开的字段
---

# `Cascader`

> 返回目录：[index.md](../index.md)

## 用途
从层级数据中逐级下钻选择，例如省/市/区、一级/二级类目。视觉上是带箭头的输入框，面板按列展开，选中最后一级后收起并把路径回显为「浙江 / 杭州 / 西湖」。

## 何时使用 / 何时不用
- 用：数据结构是严格的父子层级，且需要展示完整路径。
- 用：级联需要懒加载（选到省再拉市）。
- 用：需要一次选多个末级节点（`multiple`）。
- 不用：层级只有一层 → 用 `Select`。
- 不用：只是树形勾选、不关心路径 → 用 `TreeSelect` 或 `Tree`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `options` | `{ value, label, children }[]` | 与 `Select` 的扁平结构不同，必须嵌套 |
| `value` + `onChange(path[], selected)` | 受控值，值是路径数组 | 多选时是路径数组的数组 |
| `changeOnSelect` | 选中任意一级即触发 | 默认只在末级触发，省市区常开 |
| `loadData` | 懒加载子级，返回 Promise | 需回写 `options` 的 `children` 与 `loading` |
| `displayRender` | 自定义回显文案 | 默认用 ` / ` 连接，可只取最后一级 |
| `showSearch` | 路径搜索 | 大选项集用 `filter` 或 `sort` 优化 |

## 使用规范
1. 具名导入 `import { Cascader } from 'antd'`，`options` 必须嵌套 `children`，扁平化会自动断链。
2. 受控值是「路径数组」而不是末级 id：回填时要把 id 链还原成路径，只有末级 id 无法定位。
3. 懒加载在 `loadData` 里必须把 `children` 与 `loading` 写回对应节点，直接改原数组不会触发重渲染。
4. `showSearch` 配合 `multiple` 时字符串搜索只支持叶子路径，中文模糊搜索建议预生成 `label` 拼接。
5. `changeOnSelect` 打开后父级也可提交，需要业务上接受「只选到省」这种半截值。
6. 类目变更后旧路径可能失效，回填前先校验路径是否仍存在于最新 `options`。

## 反例
```tsx
// 错误：把末级 id 当值；懒加载里直接 mutate 原 options，面板不会更新
<Cascader value={cityId} options={tree} loadData={(node) => { node.children = await fetch(node.value); }} />
```

## 示例
```tsx
import { Cascader } from 'antd';
import { useState } from 'react';

type RegionNode = { value: string; label: string; children?: RegionNode[] };

export function RegionPicker({ tree, onPick }: { tree: RegionNode[]; onPick: (path: string[]) => void }) {
  const [path, setPath] = useState<string[]>([]);
  return (
    <Cascader
      style={{ width: 320 }}
      options={tree}
      value={path}
      changeOnSelect
      placeholder="省 / 市 / 区"
      displayRender={(labels) => labels.join(' / ')}
      onChange={(value) => {
        setPath(value as string[]);
        onPick(value as string[]);
      }}
    />
  );
}
```
