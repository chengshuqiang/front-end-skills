---
skill: antd-mobile
title: Toast.clear()
category: 命令式 API
names: [Toast.clear()]
summary: 主动关闭当前轻提示，用于常驻加载提示收尾与跳转前清理
---

# `Toast.clear()`

> 返回目录：[index.md](../index.md)

## 用途
立即关闭当前显示中的 Toast（或指定 key 的 Toast）。它主要服务于两类场景：一是常驻的「加载中」提示需要手动收尾；二是页面跳转、弹层关闭前需要清理残留提示，避免提示跟着用户跑到下一个页面。命令式提示没有组件卸载逻辑，只能靠它清理。

## 何时使用 / 何时不用
- 用：`duration: 0` 的常驻加载提示在请求结束后关闭。
- 用：路由跳转前清理当前页残留的提示。
- 用：需要替换提示内容时（先 clear 再 show），避免堆叠。
- 不用：普通 `duration: 2000` 的提示，它会自动消失，不需要手动清理。
- 不用：在 `useEffect` 清理函数里无条件调用，可能误清除其他业务模块正在展示的提示。
- 不用：想用它「关闭所有反馈类 UI」，它只影响 Toast，`Dialog`、`ActionSheet` 有各自的关闭方式。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| 调用形式 | `Toast.clear()` 关闭当前提示 | 具体是否支持按 `key` 精确关闭以安装版本为准 |
| 调用时机 | 常驻提示结束、跳转前 | 不要在组件卸载后才调用 |
| 返回值 | 无 | 关闭是同步发起的，动画结束后才真正移除 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则关闭动画缺失，提示会直接消失，视觉上像闪了一下。
2. `Toast.clear()` 必须与 `Toast.show({ duration: 0 })` 成对出现，并在 `finally` 中调用，避免请求异常时提示永远转圈。
3. 页面卸载或路由切换前不宜依赖它兜底：Toast 挂在 `body` 上，若新页面也有提示，误清除会让新页面的提示消失。
4. 多模块共用一个常驻提示时，用 key 区分（若版本支持），否则应保证同一时刻只有一个常驻提示。
5. 不要用 `Toast.clear()` 代替状态管理：加载态应由组件的 `loading` 属性表达，命令式提示只是辅助。
6. 清除后再 `show` 新提示是安全做法，但要注意清除有动画延迟，连续操作时可能看到闪烁，必要时直接替换内容。
7. 调试时若提示不消失，先排查是否有多处 `duration: 0`，再检查 `clear` 是否在异常分支被跳过。

## 反例
```tsx
// 错误：常驻提示在异常分支没有 clear，请求失败后一直转圈
Toast.show({ content: '加载中', icon: 'loading', duration: 0 });
const data = await api.load();   // 抛错时后面的 clear 不会执行
Toast.clear();
```

## 示例
```tsx
import { Toast } from 'antd-mobile';

export async function withLoading<T>(task: () => Promise<T>, text = '处理中…'): Promise<T> {
  Toast.clear();   // 先清理可能存在的残留提示
  Toast.show({ content: text, icon: 'loading', duration: 0, maskClickable: false });
  try {
    return await task();
  } finally {
    // 无论成功失败都关闭，避免提示一直转圈
    Toast.clear();
  }
}

// 使用：跳转前先收尾，避免提示跟到下一个页面
export async function goDetail(id: string, navigate: (p: string) => void) {
  await withLoading(() => api.prepare(id));
  navigate(`/detail/${id}`);
}
```
