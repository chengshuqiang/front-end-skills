---
skill: antd-mobile
title: Grid
category: 布局
names: [Grid]
summary: 九宫格入口布局，columns 固定列数，子项用 Grid.Item
---

# `Grid`

> 返回目录：[index.md](../index.md)

## 用途
把功能入口排成等宽网格，移动端最典型的「金刚区」：首页的服务入口、工具集合、分类快捷方式。固定列数保证每格宽度一致、图标与文案对齐。它只负责均分排列，不负责滚动与分页。子项使用 `Grid.Item`，内容完全自定义。

## 何时使用 / 何时不用
- 用：首页 4 列或 5 列的服务入口，每格「图标 + 一行文案」。
- 用：数量固定（8~12 个）的快捷操作区，需要整齐对齐。
- 用：需要两行以上但列数固定的宫格，例如 4 列 × 2 行。
- 不用：入口超过 12 个，改用 `List` 或横滑 `Swiper` 承载，宫格纵向会拉太长。
- 不用：内容宽度不等的标签流式布局，改用 `Space` + `flex-wrap`。
- 不用：需要分页切换的宫格（每页 8 个 + 指示点），改用 `Swiper` 内部放 `Grid`。
- 不用：桌面端 `antd` 的 `Row` / `Col` 栅格与 `Grid` 混用于同一区域。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `columns` | 每行列数 | 固定值（3/4/5），不要随屏幕宽度变化 |
| `gap` | 格子之间的间距 | 数值或 CSS 长度；与设计稿 8/12/16 对齐 |
| `Grid.Item` `onClick` | 单格点击 | 每格独立绑定，不要在外层统一处理 |
| `Grid.Item` `children` | 格子内容 | 图标 + 一行文案，文案超长要截断 |
| `Grid.Item` `key` | 唯一标识 | 用业务 id，不要用下标 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则格子宽度与间距变量不生效，会出现换行错位。
2. `columns` 必须固定，按屏幕宽度动态计算列数会让第二行图标与第一行对不齐，也会破坏设计稿比例。
3. 每格文案限制一行（最多 5 个汉字），超出用 `Ellipsis` 或截断，否则整行高度被撑高。
4. 格子内的图标尺寸统一（如 28px），不要混用不同尺寸的图标，观感会散。
5. 点击态依赖全局样式；若自定义了格子背景，需保留 `:active` 的透明度反馈，让用户知道点中了哪格。
6. 首页入口区若含图片，用 `Image` 并开 `lazy`，宫格通常位于首屏以下，懒加载能显著降低首屏请求数。
7. 格子内不要放超过一个主操作按钮，点击整格即可，塞按钮会让可点区域互相干扰。

## 反例
```tsx
// 错误：列数随宽度变化导致第二行错位；文案不截断把格子撑高
<Grid columns={window.innerWidth > 375 ? 5 : 4} gap={8}>
  {entries.map((e, i) => <Grid.Item key={i}>{e.name}（超长文案示例）</Grid.Item>)}
</Grid>
```

## 示例
```tsx
import { Grid, Image } from 'antd-mobile';
import { useNavigate } from 'react-router-dom';

const entries = [
  { id: 'recharge', name: '话费充值', icon: '/icons/recharge.png', path: '/recharge' },
  { id: 'ticket', name: '优惠券', icon: '/icons/ticket.png', path: '/ticket' },
  { id: 'bill', name: '账单', icon: '/icons/bill.png', path: '/bill' },
  { id: 'help', name: '帮助中心', icon: '/icons/help.png', path: '/help' },
];

export function HomeEntries() {
  const navigate = useNavigate();

  // 列数固定为 4，保证多行宫格纵向对齐
  return (
    <Grid columns={4} gap={12} style={{ padding: '12px 0' }}>
      {entries.map((item) => (
        <Grid.Item key={item.id} onClick={() => navigate(item.path)}>
          <div style={{ textAlign: 'center' }}>
            {/* 首屏以下图标懒加载 */}
            <Image src={item.icon} width={32} height={32} fit="contain" lazy />
            <div
              style={{
                fontSize: 12,
                marginTop: 6,
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis',
              }}
            >
              {item.name}
            </div>
          </div>
        </Grid.Item>
      ))}
    </Grid>
  );
}
```
