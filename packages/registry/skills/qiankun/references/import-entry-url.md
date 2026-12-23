---
skill: qiankun
title: importEntry(url)
category: 异常与工具 API
names: [importEntry(url)]
summary: 来自 import-html-entry 的入口解析工具，仅用于自定义加载流程的底层场景
---

# `importEntry(url)`

> 返回目录：[index.md](../index.md)

## 用途

`importEntry` 是 `import-html-entry` 提供的底层能力，qiankun 内部正是用它把子应用 HTML 解析成模板、脚本与样式，再交给沙箱执行。暴露给业务的意义是：当需要完全自定义加载流程（自建微前端、先解析再按条件执行、把子应用当资源加载而不是当应用挂载）时可以复用这套解析逻辑，而不必手写 HTML 解析与脚本执行。

## 何时使用 / 何时不用

- 用：
  - 自建微前端容器，需要复用「拉 HTML、抽脚本、抽样式、执行」的标准流程。
  - 需要在加载阶段做资源改写（替换图片地址、过滤特定脚本）后再执行。
  - 需要把子应用入口作为普通资源加载（不挂载实例）来自检连通性。
- 不用：
  - 常规 qiankun 接入不要手写解析，`registerMicroApps` / `loadMicroApp` 已覆盖。
  - 只是想检查子应用能否访问，用浏览器直接打开 `entry` 或 `curl` 更快。
  - 不支持 UMD 生命周期的子应用，靠 `importEntry` 也无法补齐生命周期。

## 签名与参数

```ts
importEntry(url: string, opts?: ImportEntryOpts): Promise<Entry>
```

| 参数 / 选项 | 类型 | 说明与默认值 |
| --- | --- | --- |
| `url` | `string` | 必填，子应用 HTML 绝对地址，与 `entry` 同义 |
| `opts.fetch` | `(url: string, init?) => Promise<Response>` | 可选，自定义请求实现（加请求头、走网关） |
| `opts.getPublicPath` | `(url: string) => string` | 可选，自定义资源基址推导 |
| `opts.getTemplate` | `(template: string) => string` | 可选，执行前改写 HTML 模板 |
| 返回值 | `Promise<Entry>` | 含 `template`、`scripts`、`styles` 以及取脚本/样式与执行脚本的方法 |

副作用是发起一次 HTML 请求并解析；返回对象中的执行方法是惰性的，调用才真正注入脚本。

## 使用规范

1. 必须传绝对地址，相对地址会以当前页面为基准解析，结果不可控。
2. 同一 `url` 不要重复调用，解析结果不会共享缓存，重复请求会成倍放大加载时间。
3. 自定义 `fetch` 时要保持返回标准 `Response`，否则解析阶段会失败。
4. `getTemplate` 里做替换要保持脚本标签完整，删掉生命周期注入点会让后续执行拿不到导出。
5. 返回值里的脚本执行方法等价于「在沙箱外执行」，自行承担全局污染风险，通常应配合沙箱使用。
6. 这是底层工具，版本间接口可能变化，使用前确认与安装的 `import-html-entry` 版本一致。
7. 引入该包会带进额外体积，业务侧只需 `entry` 配置时不要为了「更可控」而改用它。

## 反例

```ts
// 错误：传相对地址，解析基准是基座页面，拿到的往往是基座自己的 HTML
const entry = await importEntry('/order/');
```

```ts
// 错误：循环里重复解析同一入口，每次都会重新发请求
for (const app of apps) {
  const entry = await importEntry(app.entry); // 已在别处解析过
}
```

## 示例

```ts
// 自定义加载流程：先解析入口，按条件过滤脚本后再执行
import { importEntry } from 'import-html-entry';

export async function loadSubAppManually(url: string) {
  const entry = await importEntry(url, {
    // 带上基座的身份头，便于网关鉴权
    fetch: (input, init) =>
      fetch(input, { ...init, headers: { ...init?.headers, 'x-from': 'main-app' } }),
    // 过滤掉调试用脚本
    getTemplate: (template) => template.replace(/<script[^>]*debugger[^>]*><\/script>/g, ''),
  });

  // 惰性执行：此时才真正注入并运行子应用脚本
  const lifecycles = await entry.execScripts();
  console.log('解析到的脚本数量', entry.scripts.length, '样式数量', entry.styles.length);

  // 后续由自建容器负责调用 bootstrap / mount / unmount
  return lifecycles;
}
```
