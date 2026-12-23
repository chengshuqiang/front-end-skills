---
skill: antd-mobile
title: SideBar
category: 导航
names: [SideBar]
summary: 左右分栏分类导航，左侧类目受控切换并联动右侧内容
---

# `SideBar`

> 返回目录：[index.md](../index.md)

## 用途
左侧竖排类目、右侧展示对应内容的经典电商分类布局。用户点左侧类目，右侧内容区切换到该类目下的商品或信息。它适合类目固定、层级只有一层的场景，配合右侧独立滚动区可形成「左栏固定、右栏滚动」的结构。

## 何时使用 / 何时不用
- 用：商品分类页（左类目 / 右商品）。
- 用：设置中心的分类导航（左侧模块、右侧子项）。
- 用：类目数量 5~15 个且每个类目下都有内容。
- 不用：类目超过 15 个，侧栏过长需要滚动且难定位，改用 `Tabs` 或 `IndexBar`。
- 不用：页内同级内容分栏（无层级关系），改用 `Tabs`。
- 不用：底部一级导航，改用 `TabBar`。
- 不用：类目需要多级展开（父子层级），改用 `Collapse` 或两级页面。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `activeKey` / `defaultActiveKey` | 当前选中类目 | 受控配 `onChange` |
| `onChange` | 切换回调 | 参数为 key，切换时按需加载右侧数据 |
| `SideBar.Item` `key` | 类目唯一标识 | 用类目 id，避免下标 |
| `SideBar.Item` `title` | 类目文案 | 4~6 个汉字，超出会换行撑高 |
| `SideBar.Item` `disabled` | 禁用 | 无权限类目建议不渲染而不是禁用 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则侧栏的选中竖条、背景色与宽度不生效。
2. `SideBar` 与右侧内容区必须是两个独立滚动容器，侧栏固定、右侧滚动，否则整体滚动时类目会跟着跑掉。
3. 侧栏宽度固定（常用 80~100px），不要用百分比，否则长类目文案会把宽度撑开。
4. 类目项高度用固定值（如 48px），不要用百分比或随内容自适应，切换时高度不一会造成视觉跳动。
5. 右侧内容切换时要回到顶部（`scrollTop = 0`），否则用户在长列表底部切类目会落在中间。
6. 右侧首次进入某类目才请求数据并缓存，避免每个类目都预加载导致接口并发。
7. 左右两栏都要适配安全区：侧栏底部留 `env(safe-area-inset-bottom)`，右侧内容底部同样要留。

## 反例
```tsx
// 错误：侧栏宽度用百分比、项高自适应，切换时左右栏一起滚动
<div style={{ display: 'flex', height: '100%' }}>
  <SideBar style={{ width: '25%' }}>...</SideBar>
  <div>{content}</div>
</div>
```

## 示例
```tsx
import { List, SideBar } from 'antd-mobile';
import { useEffect, useRef, useState } from 'react';

interface Category { id: string; name: string; goods: string[] }

export function CategoryPage({ categories }: { categories: Category[] }) {
  const [active, setActive] = useState(categories[0]?.id);
  const rightRef = useRef<HTMLDivElement>(null);
  const current = categories.find((c) => c.id === active);

  // 切换类目后右侧回到顶部
  useEffect(() => {
    rightRef.current?.scrollTo({ top: 0 });
  }, [active]);

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 45px)' }}>
      {/* 左侧固定宽度、独立滚动 */}
      <div style={{ width: 88, overflowY: 'auto', background: 'var(--adm-color-background)' }}>
        <SideBar activeKey={active} onChange={setActive}>
          {categories.map((c) => (
            <SideBar.Item key={c.id} title={c.name} />
          ))}
        </SideBar>
      </div>

      {/* 右侧独立滚动，底部留安全区 */}
      <div
        ref={rightRef}
        style={{ flex: 1, overflowY: 'auto', paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <List header={current?.name}>
          {(current?.goods ?? []).map((g) => <List.Item key={g}>{g}</List.Item>)}
        </List>
      </div>
    </div>
  );
}
```
