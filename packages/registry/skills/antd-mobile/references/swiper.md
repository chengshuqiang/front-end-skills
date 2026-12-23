---
skill: antd-mobile
title: Swiper
category: 数据展示
names: [Swiper]
summary: 轮播 Banner 与横滑内容，用 autoplay、loop、indicator 控制行为
---

# `Swiper`

> 返回目录：[index.md](../index.md)

## 用途
横向轮播容器，用于首页 Banner、活动位、引导页、图片集横滑浏览。支持自动播放、循环、指示器与受控索引。子项用 `Swiper.Item` 包裹，内容完全自定义。它是移动端「一屏展示多份内容」的标准方案。

## 何时使用 / 何时不用
- 用：首页顶部运营 Banner，2~5 张自动轮播。
- 用：需要横滑浏览的卡片流（推荐位、图文集）。
- 用：引导页切换（配 `loop={false}` 手动滑动）。
- 不用：一屏内并排展示多张内容让用户同时比较，轮播会隐藏信息，改用横滑列表（`overflow-x: auto`）。
- 不用：轮播内容是需要精细阅读的文案或表单，用户来不及看完就切走了。
- 不用：桌面端 `antd` 的 `Carousel` 与本站 `Swiper` 混用，手势与指示器行为不一致。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `autoplay` | 是否自动播放 | 慎用：多内容轮播会自动切换，用户来不及阅读 |
| `loop` | 是否循环 | 引导页建议关闭，Banner 可开启 |
| `indicator` | 指示器渲染函数 | 传函数可自定义指示点样式 |
| `indicatorProps` | 指示器属性 | 用于控制颜色、位置等，具体字段以安装版本为准 |
| `defaultIndex` / `index` | 初始 / 当前索引 | `index` 为受控用法，需配 `onIndexChange` |
| `onIndexChange` | 索引变化回调 | 用于埋点或联动外部指示文案 |
| `Swiper.Item` `key` | 子项标识 | 必填且唯一，用业务 id |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则滑动容器的高度与指示器样式失效，子项会纵向堆叠。
2. `Swiper` 需要确定高度，子项内容高度不一致时要给 `Swiper.Item` 固定高度，否则高度按最高项撑开并留白。
3. 自动轮播必须有暂停能力或明确的停留时长（建议 ≥4 秒），无障碍场景下应提供暂停入口（以安装版本支持为准）。
4. Banner 图片必须用 `Image` 并给首图非懒加载、后续图懒加载，避免轮播切到未加载的空白。
5. 轮播项内不要放可横向滑动的子组件（横向滚动列表、可拖拽滑块），手势会互相抢占。
6. 埋点放在 `onIndexChange` 里并做去重，滑动过程中会多次触发相邻索引变化。
7. 页面不可见（切后台、路由切走）时要停止自动播放，避免后台定时器继续跑造成耗电。
8. 指示器数量超过 8 个时改成数字指示（3/8），一排圆点会挤在一起看不清。

## 反例
```tsx
// 错误：一屏多张内容自动轮播，用户无法比较也无法读完；子项高度不一致未固定高度
<Swiper autoplay loop>
  {banners.map((b) => <Swiper.Item key={b.id}><RichCard {...b} /></Swiper.Item>)}
</Swiper>
```

## 示例
```tsx
import { Image, Swiper } from 'antd-mobile';

interface Banner { id: string; image: string; link: string }

export function HomeBanner({ banners }: { banners: Banner[] }) {
  return (
    <Swiper
      loop
      autoplay
      autoplayInterval={4000}      // 停留时间足够阅读
      onIndexChange={(i) => track('banner_view', { index: i })}
      indicator={(total, current) => (
        <div style={{ position: 'absolute', bottom: 8, right: 12, color: '#fff', fontSize: 12 }}>
          {current + 1}/{total}
        </div>
      )}
    >
      {banners.map((b, i) => (
        <Swiper.Item key={b.id}>
          {/* 子项固定高度，首图不懒加载避免白屏 */}
          <div style={{ height: 160 }} onClick={() => navigate(b.link)}>
            <Image src={b.image} height={160} fit="cover" lazy={i > 0} alt="活动横幅" />
          </div>
        </Swiper.Item>
      ))}
    </Swiper>
  );
}
```
