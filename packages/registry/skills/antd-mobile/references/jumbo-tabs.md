---
skill: antd-mobile
title: JumboTabs
category: 导航
names: [JumboTabs]
summary: 大标题式分栏，用于内容型页面的多块正文切换
---

# `JumboTabs`

> 返回目录：[index.md](../index.md)

## 用途
以较大字号标题呈现的分栏控件，视觉重量接近页面小标题，用于内容型页面（商品介绍 / 参数 / 评价，文章多段内容）的分块切换。相比 `Tabs` 的下划线样式，`JumboTabs` 更像「章节导航」，切换时强调内容整体替换而非状态筛选。API 与 `Tabs` 一致，只是外观不同。

## 何时使用 / 何时不用
- 用：商品详情页的「详情 / 参数 / 评价」这类正文分块。
- 用：文章类页面的多段内容切换。
- 用：页面上没有 `Tabs` 状态下划线，需要更强的章节感。
- 不用：状态筛选（订单状态、消息类型），改用 `CapsuleTabs` 或 `Tabs`。
- 不用：标签数量超过 5 个，大字号会挤满整行。
- 不用：与 `CapsuleTabs` 在同一页混用，两套分栏视觉互相打架。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `activeKey` / `defaultActiveKey` | 当前 / 初始选中项 | 受控配 `onChange` |
| `onChange` | 切换回调 | 参数为 key，可在此时懒加载内容 |
| `JumboTabs.Tab` `key` | 唯一标识 | 用业务值，避免下标 |
| `JumboTabs.Tab` `title` | 章节标题 | 2~6 个汉字，带数量如「评价(23)」要控制长度 |
| `JumboTabs.Tab` `destroyOnClose` | 切换时销毁 | 内容含长列表或富文本时开启 |
| `JumboTabs.Tab` `forceRender` | 强制渲染 | 需要首屏就测量高度时使用，代价是首屏更重 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则标题字号与选中态样式不生效。
2. 大标题分栏通常紧跟在图片轮播或头图下方，切到吸顶位置时注意与 `NavBar` 的高度叠加，不要让两个吸顶元素重叠。
3. 内容懒渲染：每个分栏的内容在首次切换时才挂载，接口请求也放在首次激活时发起，避免进页面并发多请求。
4. 标签文案带数量（如「评价 23」）时数量会变化导致宽度跳动，建议固定宽度或只在末尾追加。
5. `destroyOnClose` 会清空滚动位置，长内容分栏若希望保留阅读进度就不要开启，改用内存缓存滚动值。
6. 富文本内容里的图片必须懒加载并限制最大宽度 100%，否则会撑破容器产生横向滚动。
7. 不要嵌套使用 `JumboTabs`，两级章节切换用户会迷失层级。

## 反例
```tsx
// 错误：6 个大标题塞满一行；没有 onChange，点击无反应
<JumboTabs defaultActiveKey="detail">
  {sections.map((s) => <JumboTabs.Tab key={s.key} title={s.longTitle}>{s.body}</JumboTabs.Tab>)}
</JumboTabs>
```

## 示例
```tsx
import { JumboTabs, List } from 'antd-mobile';
import { useState } from 'react';

export function GoodsDetail({ goodsId }: { goodsId: string }) {
  const [active, setActive] = useState('detail');
  const [params, setParams] = useState<{ label: string; value: string }[] | null>(null);

  async function onChange(key: string) {
    setActive(key);
    // 首次切到参数页才请求，避免进页面就并发
    if (key === 'param' && params === null) {
      setParams(await api.goodsParams(goodsId));
    }
  }

  return (
    <JumboTabs activeKey={active} onChange={onChange}>
      <JumboTabs.Tab key="detail" title="详情">
        <div style={{ padding: 16 }}>{/* 富文本，图片宽度限制在 100% */}</div>
      </JumboTabs.Tab>

      <JumboTabs.Tab key="param" title="参数" destroyOnClose>
        <List>
          {(params ?? []).map((p) => (
            <List.Item key={p.label} extra={p.value}>{p.label}</List.Item>
          ))}
        </List>
      </JumboTabs.Tab>

      <JumboTabs.Tab key="review" title="评价">
        <div style={{ padding: 16, color: 'var(--adm-color-weak)' }}>暂无评价</div>
      </JumboTabs.Tab>
    </JumboTabs>
  );
}
```
