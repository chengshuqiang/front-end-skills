---
skill: ant-design-react
title: Tour
category: 数据展示
names: [Tour]
summary: 新手引导组件，按步骤高亮页面元素并逐条讲解，用于功能首发引导
---

# `Tour`

> 返回目录：[index.md](../index.md)

## 用途
按顺序高亮页面上的元素并弹出讲解气泡，例如新功能引导、首次使用教学。视觉上是带遮罩的高亮框与带「上一步/下一步」的气泡卡片。

## 何时使用 / 何时不用
- 用：新功能上线，需要指明入口位置。
- 用：复杂页面首次访问，需要分步讲解。
- 用：需要用户按顺序走完几个关键区域。
- 不用：只是提示一句文案 → 用 `Tooltip` 或 `Alert`。
- 不用：步骤超过 6 步 → 拆成多个引导或改用文档。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `open` + `onClose` | 受控显隐 | 必须受控，否则无法控制结束时机 |
| `steps` | `{ title, description, target }[]` | `target` 返回 DOM 或返回函数 |
| `current` + `onChange` | 受控当前步骤 | 受控后需在 `onChange` 写回 |
| `target` | 高亮元素获取函数 | 元素不存在时该步骤会跳过 |
| `mask` | 遮罩配置 `{ color, style }` | 高对比页面下需加深遮罩 |
| `indicatorsRender` | 自定义步骤指示器 | 用于展示「2/5」 |

## 使用规范
1. 具名导入 `import { Tour } from 'antd'`，`steps` 用 `useMemo` 缓存，避免每帧重建导致定位抖动。
2. `target` 要在元素挂载后再求值，异步渲染的区域用 `() => document.querySelector('#id')` 并确保已存在。
3. 引导是否展示过要落库或写 `localStorage`，不要每次刷新都弹。
4. 用户可跳过：气泡里提供「跳过」入口，强制看完会显著降低体验。
5. 高亮区域滚动到视口内再打开（`scrollIntoView`），否则气泡可能定位到屏幕外。
6. 步骤超过 6 步要拆分；移动端高亮区域过小，`target` 换成整个容器。

## 反例
```tsx
// 错误：steps 在渲染期重建且 target 立即求值，节点还没挂载导致高亮框偏移
<Tour open steps={[{ target: () => document.querySelector('#btn')!, title: '点这里' }]} />
```

## 示例
```tsx
import { Button, Tour, type TourProps } from 'antd';
import { useMemo, useState } from 'react';

export function Onboarding({ onCreate }: { onCreate: () => void }) {
  const [open, setOpen] = useState(() => !localStorage.getItem('onboarded'));
  const steps = useMemo<TourProps['steps']>(
    () => [
      { title: '新建项目', description: '从这里开始创建第一个项目。', target: () => document.querySelector('#create')! },
      { title: '查看统计', description: '左侧导航进入数据看板。', target: () => document.querySelector('#nav-stat')! },
    ],
    [],
  );
  const finish = () => {
    localStorage.setItem('onboarded', '1');
    setOpen(false);
  };
  return (
    <>
      <Button id="create" type="primary" onClick={onCreate}>新建项目</Button>
      <Tour open={open} steps={steps} onClose={finish} />
    </>
  );
}
```
