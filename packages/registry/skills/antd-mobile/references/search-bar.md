---
skill: antd-mobile
title: SearchBar
category: 数据录入
names: [SearchBar]
summary: 搜索入口输入框，onSearch 提交关键词，onChange 只更新输入态
---

# `SearchBar`

> 返回目录：[index.md](../index.md)

## 用途
页面顶部的搜索输入框，带搜索图标、清除按钮与搜索按钮。它区分「输入中」与「提交搜索」两个阶段：`onChange` 只同步输入内容，`onSearch` 才真正发起查询。常用于商品搜索、订单查询、通讯录查找，也常作为「点击跳搜索页」的假入口。

## 何时使用 / 何时不用
- 用：列表页顶部的关键词筛选。
- 用：搜索页的输入框，配合历史记录与联想词。
- 用：首页的搜索入口（点击后跳独立搜索页）。
- 不用：只需要一个普通文本输入，用 `Input`。
- 不用：筛选条件是多选标签（品牌、规格），改用 `Selector`。
- 不用：需要复杂查询构造（多字段组合），改用筛选弹层 `Popup` + `Form`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `value` / `onChange` | 输入内容 | `onChange` 里只更新输入态，不发请求 |
| `onSearch` | 提交搜索，参数为关键词 | 真正发请求的入口，需防抖 / 防重 |
| `onClear` | 点击清除按钮 | 清除后要重置结果列表 |
| `placeholder` | 占位文案 | 写清搜索范围，如「搜索订单号」 |
| `clearable` | 是否显示清除图标 | 几乎都要开启 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则输入框圆角、清除图标与搜索按钮样式异常。
2. `onChange` 里禁止直接发请求，需防抖（≥300ms）或改为 `onSearch` 提交，否则每个字符一次请求。
3. 空关键词要拦截：`onSearch` 前 `trim()` 判空，直接返回并给 `Toast` 或保持原列表。
4. 关键词要做 URL 编码与 `trim`，中文与特殊字符（`+`、`&`）会导致后端解析错误。
5. 搜索请求要能取消：快速连续搜索时用 `AbortController` 取消上一次，避免旧结果覆盖新结果。
6. 命中搜索后保留关键词回显，刷新或返回时从 URL 读回（`?keyword=`），否则用户看不到搜的是什么。
7. 搜索后要回到列表顶部，不要停留在上一页的滚动位置。
8. 键盘搜索键用 `onEnterPress` 或 `onSearch` 触发，避免用户按了回车没反应。

## 反例
```tsx
// 错误：onChange 里每个字符都发请求；空关键词也提交，结果被清空
<SearchBar
  value={kw}
  onChange={(v) => { setKw(v); api.search(v); }}
  onSearch={(v) => search(v)}
/>
```

## 示例
```tsx
import { List, SearchBar, Toast } from 'antd-mobile';
import { useEffect, useRef, useState } from 'react';

export function GoodsSearch() {
  const [keyword, setKeyword] = useState('');
  const [result, setResult] = useState<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  async function runSearch(kw: string) {
    const text = kw.trim();
    if (!text) {
      Toast.show({ content: '请输入搜索关键词', duration: 1500 });
      return;
    }
    // 取消上一次请求，避免旧结果覆盖新结果
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const list = await api.search({ keyword: text, signal: controller.signal });
    setResult(list);
  }

  useEffect(() => () => abortRef.current?.abort(), []);

  return (
    <div>
      <SearchBar
        placeholder="搜索商品名称或编码"
        value={keyword}
        clearable
        maxLength={30}
        onChange={setKeyword}       // 只更新输入态
        onSearch={runSearch}        // 提交才请求
        onClear={() => {
          setKeyword('');
          setResult([]);
        }}
      />

      <List>
        {result.map((id) => <List.Item key={id}>{id}</List.Item>)}
      </List>
    </div>
  );
}
```
