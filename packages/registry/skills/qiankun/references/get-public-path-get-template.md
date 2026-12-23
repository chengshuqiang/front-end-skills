---
skill: qiankun
title: getPublicPath / getTemplate
category: 路由与资源路径
names: [getPublicPath, getTemplate]
summary: start 的高级选项，用于改写子应用资源基础路径与注入 HTML 模板内容，仅 2.x 可用
---

# `getPublicPath` / `getTemplate`

> qiankun（qiankun）· 分类：路由与资源路径 · [返回目录](../index.md)

## 用途
两者都是 `start(opts)` 的高级选项，用来干预「子应用 HTML 入口被解析之后、资源被加载之前」这一层：

- `getPublicPath(entry)`：自定义子应用的资源基础路径。当子应用返回的 HTML 里资源是相对路径、又无法在构建时确定部署目录时，用它统一改写成绝对地址。
- `getTemplate(tpl)`：拿到解析后的 HTML 模板字符串，返回替换后的模板。用于注入 `<meta>`（CSP、viewport）、给子应用加统一的外层容器标记、替换构建期占位符。

## 何时使用 / 何时不用
- 用：子应用由多个环境共用一份构建产物，资源前缀只能在运行时决定。
- 用：需要给所有子应用统一注入 meta 信息或埋点脚本。
- 用：子应用 HTML 模板里有构建期占位符需要在加载时替换。
- 不用：只需要静态资源路径，优先用子应用侧的 `publicPath` + `window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__`，不必动基座配置。
- 不用：想改子应用的业务行为，应该通过 `props` 传能力，而不是改模板。
- 不用：升级到 3.x 后 API 已调整，是否仍支持 `getPublicPath` / `getTemplate` 必须以安装版本的官方文档与类型声明为准。

## 关键 API
| 选项 | 签名 | 说明与注意事项 |
| --- | --- | --- |
| `getPublicPath` | `(entry: string) => string` | 入参是子应用 entry 地址，返回值作为资源基础路径；必须是绝对 URL 或以 `/` 开头的路径，且以 `/` 结尾 |
| `getTemplate` | `(tpl: string) => string` | 入参是解析后的 HTML 文本，必须返回合法 HTML 字符串 |
| 放置位置 | `start({ getPublicPath, getTemplate })` | 属于全局配置，对所有子应用生效 |
| 版本 | qiankun 2.x | 3.x 架构调整，使用前先确认安装版本 |

## 使用规范
1. 两个函数都会对所有子应用生效，内部要按 `entry` 或模板内容分支处理，不要在函数里写死某个子应用的逻辑而不做判断。
2. `getPublicPath` 的返回值必须带协议与域名（或至少以 `/` 开头），且以 `/` 结尾，否则拼接出的资源地址会少一层或错位。
3. `getTemplate` 里只做「追加 / 替换占位符」这类幂等操作：重复执行不能产生重复标签，否则热更新后模板里会堆积多份 meta。
4. 不要在 `getTemplate` 里用正则重写 `script` / `link` 的 `src`、`href`：资源路径由 qiankun 的加载器统一处理，手工改写会与沙箱、publicPath 改写互相覆盖。
5. 函数内不要做异步请求或读取 DOM：它们在加载关键路径上同步执行，阻塞会直接拖慢子应用首屏。
6. 注入内容要能安全回滚：加上明显的注释标记（如 `<!-- qiankun-injected -->`），便于排查重复注入。
7. 出问题时先注释掉这两个选项验证：子应用白屏、样式全丢、资源 404 都可能由它们引起。

## 反例
```ts
// 错误：getPublicPath 返回值没有以 / 结尾，拼接后变成 https://cdn.com/appmain.js
start({
  getPublicPath: (entry) => new URL(entry).origin + '/apps/order',
});

// 错误：getTemplate 每次都在前面插入 meta，热更新后堆积多份
start({
  getTemplate: (tpl) => `<meta name="referrer" content="no-referrer">${tpl}`,
});
```

## 示例
```ts
import { start } from 'qiankun';

const CDN_MAP: Record<string, string> = {
  '//localhost:8081': '/apps/order/',
  'https://cdn.example.com/order/': 'https://cdn.example.com/order/',
};

start({
  // 按 entry 映射到各自的资源基础路径，统一以 / 结尾
  getPublicPath: (entry) => CDN_MAP[entry] ?? `${new URL(entry).origin}/`,

  // 幂等注入：已存在则原样返回，避免重复执行时堆积
  getTemplate: (tpl) => {
    if (tpl.includes('<!-- qiankun-injected -->')) return tpl;
    const injected = `<!-- qiankun-injected -->\n<meta name="referrer" content="no-referrer">\n`;
    return tpl.replace('<head>', `<head>\n${injected}`);
  },
});
```
