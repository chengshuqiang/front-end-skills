---
skill: antd-mobile
title: NoticeBar
category: 通用
names: [NoticeBar]
summary: 页面顶部公告与活动说明条，长文案开 wrap 换行或保持滚动
---

# `NoticeBar`

> 返回目录：[index.md](../index.md)

## 用途
在页面顶部横向展示一条公告、活动规则或系统通知，默认单行滚动播放，适合长度超过一屏的提示文案。它解决「必须让用户看到但不打断操作」的信息传达：不遮挡内容、不阻断交互，可关闭。常用于首页活动、订单页状态说明、页面级规则提示。

## 何时使用 / 何时不用
- 用：活动规则、运营公告等一次性阅读的说明，用户不看也不影响主流程。
- 用：页面级状态提示（「当前为测试环境」），可长期驻留。
- 用：需要可关闭的通知，配 `closeable` 与 `onClose`。
- 不用：必须用户确认才能继续的错误（支付失败、登录过期），改用 `Dialog`。
- 不用：操作结果的即时反馈（提交成功），改用 `Toast`。
- 不用：承载多行富文本协议内容，改用 `Collapse` 或独立协议页。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `content` | 文案内容 | 也可用 `children`；注意不要同时传 |
| `wrap` | 是否多行换行显示 | 默认单行滚动；规则类长文案建议开 `wrap` |
| `color` | `default` / `alert` / 自定义色值 | 告警类用 `alert`，与主题色保持一致 |
| `icon` | 左侧图标 | 传 `antd-mobile-icons` 节点，误导性图标会削弱提示 |
| `closeable` / `onClose` | 是否可关闭及关闭回调 | 关闭状态要持久化，否则刷新后又出现 |
| `extra` | 右侧额外操作 | 放「查看详情」，点击区域要够大 |
| `delay` / `speed` / `loop` | 滚动延迟、速度、是否循环 | 仅在未开 `wrap` 时生效；`loop` 长驻会持续触发重绘 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则滚动动画与左右内边距缺失。
2. 文案超过两行且属于必须读完的规则时用 `wrap`，不要依赖滚动（用户滑动页面时看不到已滚过的文字）。
3. 常驻滚动（`loop` 默认开启）在低端安卓机上会持续触发合成层重绘，长列表页面建议关闭 `loop` 或改 `wrap`。
4. 关闭状态要写进本地存储或后端已读标记，否则每次进页面都会重新弹出，形成噪音。
5. `NoticeBar` 放在 `NavBar` 下方、列表上方，不要 `fixed` 定位，避免遮挡首屏内容与弹层。
6. 文案要短句化、可扫读，禁止把接口错误信息原样透出。
7. 同屏只保留一条 `NoticeBar`，多条并存时用户会全部忽略。

## 反例
```tsx
// 错误：把必须确认的错误放进 NoticeBar；关闭状态没持久化，每次进页面又出现
<NoticeBar content="支付失败，请重新支付" onClose={() => setOpen(false)} />
```

## 示例
```tsx
import { NoticeBar } from 'antd-mobile';
import { SoundOutline } from 'antd-mobile-icons';

export function ActivityHeader() {
  // 关闭状态持久化在本地，避免反复打扰
  const [closed, setClosed] = useState(() => localStorage.getItem('notice-2026') === '1');
  if (closed) return null;

  return (
    <NoticeBar
      wrap
      icon={<SoundOutline />}
      extra={
        <span
          style={{ color: 'var(--adm-color-primary)', whiteSpace: 'nowrap' }}
          onClick={() => navigate('/activity/rule')}
        >
          查看详情
        </span>
      }
      closeable
      onClose={() => {
        localStorage.setItem('notice-2026', '1');
        setClosed(true);
      }}
      content="双十二活动期间下单立减 20 元，同一账号限参与一次，退款订单不返还优惠"
    />
  );
}
```
