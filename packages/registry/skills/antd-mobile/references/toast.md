---
skill: antd-mobile
title: Toast
category: 反馈
names: [Toast]
summary: 轻提示，Toast.show 必须传 duration 并在卸载前完成调用
---

# `Toast`

> 返回目录：[index.md](../index.md)

## 用途
展示一条不打断操作的轻量提示：操作成功、失败原因、轻量警告。它以命令式 API 调用（`Toast.show`），无需在 JSX 里维护可见状态，适合散落在业务回调里的反馈。与之配套的还有 `Toast.clear()`（主动关闭）与 `Toast.show` 的配置项。

## 何时使用 / 何时不用
- 用：操作结果反馈（已保存、已复制、提交失败）。
- 用：异步请求失败的原因提示（网络异常、库存不足）。
- 用：需要带图标的结果提示（成功 / 失败 / 加载中）。
- 不用：需要用户确认或选择，改用 `Dialog`。
- 不用：错误信息较长或需要用户处理，改用 `Dialog.alert` 或页面内提示。
- 不用：关键错误（登录失效），改用 `Dialog.confirm` 引导重新登录。
- 不用：同屏连续多条提示，应合并文案或改为 `NoticeBar`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `content` | 提示文案 | 一行短句，不超过 15 个汉字 |
| `duration` | 展示时长（毫秒） | 必须显式传，常见 1500~2000；传 `0` 表示常驻需手动 `Toast.clear()` |
| `position` | `top` / `center` / `bottom` | 默认居中；避免与底部操作栏重叠 |
| `icon` | `success` / `fail` / `loading` 或自定义节点 | 用图标替代长文案表达结果 |
| `maskClickable` | 遮罩层是否可点穿 | 加载类提示需要关闭点击穿透时设为 false |
| `getContainer` | 挂载容器 | 默认 `body`；特殊层级需求时使用 |
| `afterClose` | 关闭后回调 | 用于关闭后跳转等后续动作 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则 Toast 的背景、圆角与动画不生效，可能显示成裸文本。
2. `duration` 必须显式给（如 `2000`），省略时不同版本行为不一致，可能出现「永不消失」。
3. `Toast.show` 渲染到 `body` 下，与组件生命周期无关；组件已卸载后再调用仍会显示，容易在路由切换后出现「幽灵提示」。
4. 连续调用多个 `Toast.show` 会叠加，需要先 `Toast.clear()` 或复用同一个提示（如「处理中」→「成功」用 `Toast.clear()` 后再 show）。
5. 提交类操作不要只用 Toast 表达成功，关键结果（支付成功、下单完成）必须用 `Result` 页或 `Dialog`，Toast 一闪而过用户会怀疑是否成功。
6. Toast 文案要写清结果而非原因，错误详情放到 `Dialog.alert` 里展示，Toast 只给一句可读的结论。
7. 关闭动画期间再次 show 会排队，交互密集页面要注意节流，避免提示堆叠。
8. 不要在 `useEffect` 的清理函数里调用 Toast，会在组件卸载后触发，产生难以排查的提示残留。

## 反例
```tsx
// 错误：不传 duration 行为不一致；连续 show 多条导致堆叠
Toast.show({ content: '保存成功' });
Toast.show({ content: '同步中' });
Toast.show({ content: '已完成' });
```

## 示例
```tsx
import { Toast } from 'antd-mobile';

export async function saveProfile(values: ProfileInput) {
  // 先清掉可能存在的旧提示，避免堆叠
  Toast.clear();
  Toast.show({ content: '保存中…', icon: 'loading', duration: 0, maskClickable: false });

  try {
    await api.saveProfile(values);
    Toast.clear();                       // 先关掉 loading
    Toast.show({ content: '保存成功', icon: 'success', duration: 1500 });
    return true;
  } catch (err) {
    Toast.clear();
    // 只给可读结论，详细信息交给日志或 Dialog
    Toast.show({ content: '保存失败，请重试', icon: 'fail', duration: 2000 });
    console.error(err);
    return false;
  }
}
```
