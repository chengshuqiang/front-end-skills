---
skill: antd-mobile
title: Toast.show(content)
category: 命令式 API
names: [Toast.show(content)]
summary: 命令式轻提示，按对象传参并显式给出 duration 与 icon
---

# `Toast.show(content)`

> 返回目录：[index.md](../index.md)

## 用途
在任意业务代码里直接弹出一条轻提示，不需要在 JSX 里挂载组件、也不需要维护可见状态。参数以对象形式传入（`{ content, duration, icon, position }`），是移动端最高频的反馈 API。适合接口回调、点击处理、路由跳转前的短反馈。

## 何时使用 / 何时不用
- 用：接口成功 / 失败的即时反馈（已保存、提交失败）。
- 用：需要图标强化的结果（`icon: 'success' | 'fail'`）。
- 用：需要常驻等待提示（`duration: 0` + `icon: 'loading'`，完成后 `Toast.clear()`）。
- 不用：需要用户确认，改用 `Dialog.confirm`。
- 不用：长文案或需要用户阅读的说明，改用 `Dialog.alert` 或页面提示。
- 不用：一个流程的最终结果，改用 `Result` 页面（用户需要看下一步入口）。
- 不用：在渲染函数里调用（每次渲染都弹一次），只放在事件回调与副作用里。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `content` | 提示文案 | 必填，一行短句，语义是「结果」而非「原因」 |
| `duration` | 展示时长（毫秒） | 建议 1500~2000；`0` 表示常驻，需 `Toast.clear()` |
| `position` | `top` / `center` / `bottom` | 默认居中；底部有操作栏时避免 `bottom` |
| `icon` | `success` / `fail` / `loading` 或自定义节点 | 用图标替代长文案，减少阅读成本 |
| `maskClickable` | 是否允许点击穿透 | 加载类提示要设为 `false`，防止用户误操作 |
| `afterClose` | 关闭后回调 | 需要在提示结束后跳转时使用 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则提示的背景、圆角与位移动画不生效，可能贴在页面顶部。
2. 一律用对象形式传参（`Toast.show({ content })`），字符串形式在不同版本支持不一致，统一写法避免踩坑。
3. `duration` 必传；用 `duration: 0` 做常驻加载提示时，必须保证有 `Toast.clear()` 与之配对（`try/finally`）。
4. 同一时刻只保留一条提示：连续触发前先 `Toast.clear()`，否则提示会排队叠加，用户看到多次残留。
5. 组件卸载后仍会调用（渲染到 `body`），路由跳转后的回调里不要弹提示，可在跳转前先弹。
6. 文案要短且可执行（「库存不足，仅剩 2 件」优于「操作失败」），禁止把接口错误码直接展示给用户。
7. 高频场景（滚动加载失败）要做节流，否则弱网下会连续弹十几条。
8. 提示只是辅助反馈，关键状态（已下单、已支付）必须落到页面可见位置。

## 反例
```tsx
// 错误：在渲染函数里调用，每次渲染都弹一次；常驻 loading 没有配对 clear
if (error) Toast.show({ content: error, duration: 0 });
```

## 示例
```tsx
import { Toast } from 'antd-mobile';

interface Result { ok: boolean; msg?: string }

export async function submitOrder(payload: OrderInput): Promise<boolean> {
  Toast.clear();   // 先清理残留，避免与常驻提示叠加
  Toast.show({
    content: '提交中…',
    icon: 'loading',
    duration: 0,           // 常驻
    maskClickable: false,  // 加载中禁止点穿
  });

  try {
    const res: Result = await api.submitOrder(payload);
    if (!res.ok) {
      // 文案给结论，不给错误码
      Toast.show({ content: res.msg ?? '提交失败，请稍后重试', icon: 'fail', duration: 2000 });
      return false;
    }
    Toast.show({ content: '下单成功', icon: 'success', duration: 1500 });
    return true;
  } catch {
    Toast.show({ content: '网络异常，请重试', icon: 'fail', duration: 2000 });
    return false;
  } finally {
    Toast.clear();   // 与常驻提示配对清除
  }
}
```
