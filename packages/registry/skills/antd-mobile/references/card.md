---
skill: antd-mobile
title: Card
category: 布局
names: [Card]
summary: 信息块分组容器，title 加 extra 右侧操作，内容区放自定义节点
---

# `Card`

> 返回目录：[index.md](../index.md)

## 用途
把一块相关信息（订单摘要、活动卡片、表单分组）包成带标题与右侧操作的独立卡片，形成页面内的信息层级。相比 `List` 的行式结构，`Card` 内容区完全自由，适合放图文混排、多列数据、自定义组件。移动端常用在首页模块、详情页信息块。

## 何时使用 / 何时不用
- 用：首页需要多个视觉分区的模块（公告卡、推荐卡、订单摘要卡）。
- 用：内容区结构自由（图片 + 标题 + 多行描述 + 按钮组），`List.Item` 装不下。
- 用：需要标题栏右侧带「查看全部」入口。
- 不用：等宽等高的一行行数据（设置项、表单项），改用 `List`。
- 不用：卡片之间是父子关系需要层层嵌套，改用标题 + `Divider` 或分组 `List`。
- 不用：把每条列表记录都做成 Card，滚动长度与视觉重量都会失控，改用 `List.Item`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `title` | 卡片标题 | 不传则不渲染标题栏，只有内容区 |
| `extra` | 标题栏右侧内容 | 常放「更多」链接，点击需 `stopPropagation` |
| `onBodyClick` | 内容区点击 | 整卡可点时用它，不要给 `div` 外套 `onClick` |
| `bodyStyle` | 内容区样式 | 用于内边距微调，不要写死高度 |
| `onClick` | 卡片点击 | 与 `onBodyClick` 二选一，避免触发两次 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则卡片圆角、阴影与标题字号全部缺失。
2. 圆角与背景跟随 `--adm-radius-*`、`--adm-color-box` 变量，需要调整时在 `ConfigProvider` 统一改，不要给每张卡写内联背景。
3. 卡片不能嵌套卡片，视觉层级超过两层时改用标题 + 分隔线。
4. `extra` 里的可点击元素要阻止冒泡，否则会同时触发卡片整体的 `onClick`。
5. 卡片外部的间距统一由 `Space` 或父容器 `gap` 控制，不要在卡片内写 `margin` 制造间距。
6. 图片类卡片里的图片必须用 `Image` 并开 `lazy`，卡片进入视口才加载，避免首屏拉满带宽。
7. 卡片内如果要放超过一屏的内容（如富文本详情），改用独立页面，不要让卡片内部再滚动。

## 反例
```tsx
// 错误：Card 嵌套 Card 表达层级；extra 点击同时触发整卡跳转
<Card title="订单">
  <Card title="商品">{items.map((i) => <div key={i.id}>{i.name}</div>)}</Card>
  <span onClick={() => navigate('/detail')}>详情</span>
</Card>
```

## 示例
```tsx
import { Button, Card, Image, Space } from 'antd-mobile';

interface Order { id: string; cover: string; name: string; price: string }

export function OrderCard({ order, onDetail }: { order: Order; onDetail: () => void }) {
  return (
    <Card
      title={`订单 ${order.id}`}
      // extra 内阻止冒泡，避免触发整卡点击
      extra={
        <span
          onClick={(e) => {
            e.stopPropagation();
            onDetail();
          }}
        >
          查看详情
        </span>
      }
      onBodyClick={onDetail}
    >
      <Space align="start" block>
        {/* 图片懒加载，进入视口才请求 */}
        <Image src={order.cover} width={64} height={64} fit="cover" lazy />
        <div>
          <div>{order.name}</div>
          <div style={{ color: 'var(--adm-color-danger)' }}>{order.price}</div>
        </div>
      </Space>

      <Button size="small" color="primary" fill="outline" style={{ marginTop: 12 }}>
        再次购买
      </Button>
    </Card>
  );
}
```
