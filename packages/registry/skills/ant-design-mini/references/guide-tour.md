---
skill: ant-design-mini
title: GuideTour
category: 数据展示
names: [GuideTour]
summary: 新手引导分步高亮组件，steps 声明内容且当前步受控，只在首次展示
---

# `GuideTour`

> Ant Design Mini（ant-design-mini）· 分类：数据展示
> 返回目录：[index.md](../index.md)

## 用途

新手引导的分步高亮蒙层：依次指向页面关键入口，配说明文案与"下一步"。用于降低新用户首屏认知成本，把"这里有功能"用一次性教学说清。

## 何时使用 / 何时不用

**用**
- 新用户首次进入首页/工作台，需要指向 2~4 个关键入口。
- 新功能上线后的一次性提示。
- 需要在引导里解释复杂交互的用法。

**不用**
- 每次进入都要提示的说明：改用 `NoticeBar` 或帮助中心。
- 必须用户处理的错误/风险：改用 `Dialog` 二次确认（`visible` + `footer` 按钮）。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `steps` | 引导步骤数组（目标、文案） | 结构与定位字段以安装版本为准 |
| `current` | 当前步，受控 | 从 0 开始 |
| `visible` | 引导是否展示 | 受控，结束后置 false |
| `onChange` | 步骤切换回调 | 回调里推进 `current` |
| `onClose` | 关闭/跳过回调 | 关闭时写入已读标记 |

## 使用规范

1. `usingComponents` 写 `"ant-guide-tour": "antd-mini/es/GuideTour/index"`，只在需要引导的页面声明，避免增大主包。
2. 必须"只展示一次"：结束后写本地标记（如 `guide_v1_shown`），版本升级换新标记，不要每次进入都弹。
3. 目标定位依赖节点渲染完成，要在 `onReady` 之后再显示，`onLoad` 阶段元素还不存在。
4. 蒙层出现时提供明显的"跳过"，强制走完会被差评。
5. `current` 只在 `onChange` 里推进，不要用定时器自动翻页。
6. 文案控制在 30 字内并明确指向（"点这里可以…"）；关闭引导后清理相关字段；两端自定义节点定位与 `z-index` 处理不同，有自定义导航栏或底栏时必须双端实测。

## 反例

```js
// 错误：没有持久化标记，每次进入首页都弹一次引导
onReady() { this.setData({ guideVisible: true }); }
```

```js
// 错误：onLoad 里就显示引导，目标节点还没渲染，高亮位置偏移到左上角
onLoad() { this.setData({ guideVisible: true }); }
```

## 示例

```xml
<!-- pages/home/index.axml -->
<ant-guide-tour visible="{{guideVisible}}" steps="{{guideSteps}}" current="{{guideStep}}"
  onChange="onGuideChange" onClose="onGuideClose" />
```

```js
// pages/home/index.js：只首次展示，节点就绪后再弹
const GUIDE_KEY = 'guide_home_v1';

Page({
  data: { guideVisible: false, guideStep: 0, guideSteps: [] },
  onReady() {
    if (my.getStorageSync({ key: GUIDE_KEY }).data) return;
    this.setData({
      guideSteps: [
        { title: '这里是搜索', description: '点这里可以搜索商品' },
        { title: '这里是订单', description: '点这里查看订单进度' },
      ],
      guideVisible: true,
    });
  },
  onGuideChange(step) { this.setData({ guideStep: step }); },
  onGuideClose() {
    this.setData({ guideVisible: false });
    my.setStorageSync({ key: GUIDE_KEY, data: true });
  },
});
```
