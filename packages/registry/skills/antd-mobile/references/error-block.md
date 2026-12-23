---
skill: antd-mobile
title: ErrorBlock
category: 通用
names: [ErrorBlock]
summary: 空态与异常页的统一占位，status 选择内置插画并给出重试入口
---

# `ErrorBlock`

> 返回目录：[index.md](../index.md)

## 用途
统一「没有数据 / 网络断开 / 服务繁忙」三类空态与异常态的视觉表达，用内置插画替代各页面自造的灰色文字。它保证全站异常页插图、标题、描述、操作按钮的位置一致，用户不会在不同页面看到四种空态样式。通常与列表数据请求的结果判断配合使用。

## 何时使用 / 何时不用
- 用：列表请求成功但数组为空（搜索无结果、暂无订单）。
- 用：网络异常、请求失败且可以重试的页面主区域。
- 用：满屏错误页（`fullPage`），如 H5 容器内的兜底页。
- 不用：局部小模块的数据为空（如某个卡片内），改用一行说明文字或 `Skeleton`。
- 不用：静默失败的非关键请求，弹一次 `Toast` 即可，不要整块替换内容。
- 不用：需要用户立即决策的错误（支付失败需重试或换方式），用 `Dialog` / `Result` 更合适。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `status` | `default` / `disconnected` / `empty` / `busy` | 默认 `default`；按「无数据 / 断网 / 服务繁忙」分别选用 |
| `title` | 主标题文案 | 不传时用 `status` 对应内置文案 |
| `description` | 补充说明 | 写清下一步怎么做，不要只写「出错了」 |
| `fullPage` | 是否整屏居中 | 整页兜底时开启，列表内局部空态不要开启 |
| `children` | 底部操作区 | 放重试按钮或返回入口，不要超过两个 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则内置插画尺寸与文字间距异常。
2. 空态必须区分「加载中 / 加载失败 / 确实为空」三种状态：加载中用 `Skeleton`，失败用 `ErrorBlock status="disconnected"` 加重试，空数据用 `status="empty"`。
3. 不要把 `ErrorBlock` 放进 `PullToRefresh` 的可下拉区域之外，否则用户无法下拉重试；放在内部可以保留下拉手势。
4. `fullPage` 模式下要留出 `NavBar` 高度并考虑安全区，不要用 `100vh` 撑满，否则 iOS 地址栏收缩时会溢出。
5. 重试按钮点击后必须给出 loading 反馈（`Button loading`），避免用户连续点击发起多次请求；文案要中性可执行，不要暴露接口错误码。
6. 不要用 `ErrorBlock` 承载登录过期等需要跳转的强提示，这类场景直接用 `Dialog.confirm` 引导重新登录。

## 反例
```tsx
// 错误：任何异常都显示同一个"暂无数据"，用户不知道是空还是失败，也没有重试入口
{list.length === 0 && <ErrorBlock />}
```

## 示例
```tsx
import { Button, ErrorBlock, List, Skeleton } from 'antd-mobile';
import { useEffect, useState } from 'react';

export function OrderList() {
  const [list, setList] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    setFailed(false);
    try {
      setList(await api.orders());
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  if (loading && list === null) return <Skeleton animated><Skeleton.Title /><Skeleton.Paragraph rows={3} /></Skeleton>;

  // 失败与空数据用不同 status，且都给出下一步
  if (failed) {
    return (
      <ErrorBlock
        status="disconnected"
        title="网络不太稳定"
        description="请检查网络后重试"
      >
        <Button color="primary" fill="outline" loading={loading} onClick={load}>重新加载</Button>
      </ErrorBlock>
    );
  }

  if (list?.length === 0) {
    return <ErrorBlock status="empty" description="还没有订单，去首页看看吧" />;
  }

  return <List>{list?.map((id) => <List.Item key={id}>{id}</List.Item>)}</List>;
}
```
