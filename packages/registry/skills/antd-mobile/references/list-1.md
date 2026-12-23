---
skill: antd-mobile
title: List
category: 数据展示
names: [List, Card, Steps, Tabs]
summary: 纯展示型组合的复用说明，展示态不绑定请求与副作用
---

# `List` / `Card` / `Steps` / `Tabs`

> 返回目录：[index.md](../index.md)

## 用途
这一条目是「展示型复用」的补充说明：`List`、`Card`、`Steps`、`Tabs` 在纯展示场景（只看不操作）下的统一约束。它们既可能是导航结构，也可能是信息展示结构，区别在于是否承担跳转与状态切换。本条目关注的不是具体 API，而是「展示态不要塞业务副作用」这条边界。各组件的完整 API 见各自的独立文件。

## 何时使用 / 何时不用
- 用：订单详情里用 `Steps` 展示流转进度、用 `List` 展示键值信息、用 `Card` 分区，纯读不写。
- 用：数据由父级页面统一获取后下传，展示组件只负责渲染。
- 用：需要多个展示组件组合成一个只读信息页（账单、合同摘要）。
- 不用：展示组件内部自己发请求获取数据，数据获取与渲染耦合后无法复用也无法测试。
- 不用：把 `Tabs` 当导航路由使用并各自懒加载数据（这属于导航职责，见 `tabs.md`）。
- 不用：在 `Card` 的渲染函数里触发埋点、上报、状态更新，渲染次数不等于用户行为次数。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `List` `header` | 分组标题 | 展示态只需要标题与行内容，不要绑 `onClick` |
| `List.Item` `extra` | 右侧展示值 | 展示态用文本，不要放按钮 |
| `Card` `title` / `extra` | 卡片标题与右侧内容 | 只读场景 `extra` 用文本时间戳 |
| `Steps` `current` | 当前步骤索引 | 由后端流转状态映射，前端不自造进度 |
| `Tabs` `activeKey` | 当前选中的展示分栏 | 只读场景只切换内容，不触发请求 |
| 数据入口 | 一律由 props 传入 | 展示组件不持有请求逻辑 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，展示组件同样依赖全局样式，缺它会出现分隔线与标题字号异常。
2. 展示组件内部禁止发请求、禁止 `useEffect` 拉数据，数据由页面统一获取后以 props 下传。
3. 展示组件内禁止写埋点与上报，埋点放在页面的交互回调里，避免重渲染导致重复上报。
4. `Steps` 的 `current` 必须由后端状态映射成索引，前端硬编码进度会在状态回退时显示错误。
5. 长文本展示配合 `Ellipsis`，长列表配合 `InfiniteScroll` 或虚拟滚动，纯展示页同样要考虑性能。
6. 展示态的图片必须 `Image lazy`，详情页图片往往多且大，全量加载会拖慢首屏。
7. 只读信息块的顺序与后端字段语义一致，不要为了版式调换字段顺序导致误读。

## 反例
```tsx
// 错误：展示组件内部发请求并上报，重渲染时重复请求、重复上报
function OrderInfo({ id }: { id: string }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    api.detail(id).then(setData);
    track('order_view'); // 每次挂载/重渲染都可能触发
  }, [id]);
  return <List>{/* ... */}</List>;
}
```

## 示例
```tsx
import { Card, List, Steps } from 'antd-mobile';

interface OrderDetail {
  id: string;
  amount: string;
  steps: { title: string; description: string }[];
  currentStep: number;
}

// 纯展示：数据全部由 props 传入，组件内无请求、无副作用
export function OrderInfoCard({ data }: { data: OrderDetail }) {
  return (
    <Card title={`订单 ${data.id}`} extra={data.amount}>
      <Steps current={data.currentStep} direction="vertical">
        {data.steps.map((s) => (
          <Steps.Step key={s.title} title={s.title} description={s.description} />
        ))}
      </Steps>

      <List header="金额明细">
        <List.Item extra={data.amount}>实付金额</List.Item>
      </List>
    </Card>
  );
}
```
