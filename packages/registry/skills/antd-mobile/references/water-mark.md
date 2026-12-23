---
skill: antd-mobile
title: WaterMark
category: 通用
names: [WaterMark]
summary: 敏感页面铺水印做泄漏溯源，fullPage 铺满但不可当权限控制
---

# `WaterMark`

> 返回目录：[index.md](../index.md)

## 用途
在含敏感信息的页面（工号薪资、客户手机号、内部报表）上平铺半透明水印文字，用于截图外泄后的溯源。它以背景层方式渲染，不会挡住内容与交互。水印只提供威慑与追溯线索，不能替代权限校验与脱敏。常用于企业内部 H5、后台移动端。

## 何时使用 / 何时不用
- 用：展示员工工号、手机号、金额等敏感数据的详情页，水印文案定为「工号 + 姓名」。
- 用：整页截图取证需求较强的内容页，用 `fullPage` 铺满。
- 不用：把它当权限控制手段，水印可被开发者工具移除，真正的权限必须在接口层校验。
- 不用：在长列表每一行重复包一层 `WaterMark`，会创建大量 Canvas 节点导致滚动卡顿。
- 不用：在需要高清截图的分享卡片、海报上铺水印，会影响观感与内容阅读。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `content` | 水印文字或文字数组 | 多行水印传数组；内容要能定位到人（工号/手机号后四位） |
| `image` | 图片水印地址 | 与 `content` 二选一；图片需压缩，否则影响首屏 |
| `gapX` / `gapY` | 水平、垂直间距 | 间距过大会被裁剪拼接绕过，建议不超过 200 |
| `fontColor` | 文字颜色 | 半透明（如 `rgba(0,0,0,0.12)`），避免影响阅读 |
| `fontSize` | 字号 | 常用 14~16，过大遮挡内容 |
| `rotate` | 旋转角度 | 常用 `-20` 左右，便于溯源又不干扰阅读 |
| `fullPage` | 是否铺满整页 | 整页截图场景开启；局部水印不要开启 |
| `zIndex` | 层级 | 保持低于弹层，否则会盖住 `Popup` / `Dialog` |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则水印容器的高度计算与滚动同步可能异常。
2. `fullPage` 会把水印固定在视口层，页面滚动时水印不跟随内容，视觉上像固定贴膜；内容需与正文对比度拉开，否则阅读疲劳。
3. 水印文案要随登录态动态生成，禁止写死静态文案（写死等于没有溯源价值）。
4. 列表页只在最外层包一次 `WaterMark`，不要逐行包裹，Canvas 实例数量会直接影响滚动帧率。
5. `zIndex` 必须低于弹层默认层级，否则 `Popup`、`ImageViewer` 会被水印盖住。
6. 水印不能替代脱敏，手机号、身份证在接口返回时就应脱敏，水印只做二次防护。
7. 打印或导出 PDF 前要评估水印效果，部分容器会把水印层丢弃。

## 反例
```tsx
// 错误：每一行都包一层 WaterMark，长列表滚动卡顿；zIndex 过高盖住弹层
{list.map((row) => (
  <WaterMark key={row.id} content="内部资料" zIndex={9999}>
    <Row data={row} />
  </WaterMark>
))}
```

## 示例
```tsx
import { List, WaterMark } from 'antd-mobile';

export function SalaryDetail({ staff }: { staff: { no: string; name: string } }) {
  // 水印文案随登录用户动态生成，用于截图溯源
  const mark = `${staff.name} ${staff.no}`;

  return (
    <WaterMark
      content={mark}
      fullPage
      gapX={120}
      gapY={120}
      rotate={-20}
      fontSize={14}
      fontColor="rgba(0, 0, 0, 0.12)"
    >
      <List header="本月薪资">
        <List.Item extra="¥ 18,600.00">应发工资</List.Item>
        <List.Item extra="¥ 3,120.00">社保公积金</List.Item>
        <List.Item extra="¥ 15,480.00">实发工资</List.Item>
      </List>
    </WaterMark>
  );
}
```
