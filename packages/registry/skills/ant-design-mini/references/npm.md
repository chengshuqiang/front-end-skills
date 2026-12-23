---
skill: ant-design-mini
title: npm 构建
category: 引入方式
names: [npm 构建]
summary: 支付宝走 IDE 的 npm 构建、微信走构建 npm，依赖升级后必须重新构建产物
---

# `npm 构建`

> Ant Design Mini（ant-design-mini）· 分类：引入方式
> 返回目录：[index.md](../index.md)

## 用途

把 `node_modules` 里的 `antd-mini` 转成小程序可识别的产物目录（如 `miniprogram_npm`）。没有构建产物时，`usingComponents` 里的 `antd-mini/es/Xxx/index` 无法解析，表现为组件不渲染、页面白屏。

## 何时使用 / 何时不用

**用**
- 首次接入 `antd-mini` 后，运行前必须构建。
- 升级/降级 `antd-mini` 版本后必须重新构建。
- 切换分支导致依赖锁文件变化后，构建一次更稳妥。

**不用**
- 只在 H5/其他端使用组件库：小程序构建流程不适用。
- 用源码目录直接拷贝的方式接入（不推荐）：应改为标准 npm 依赖，便于升级。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| 支付宝 IDE | 菜单中的「npm 构建」 | 构建后生成 `miniprogram_npm` |
| 微信开发者工具 | 工具 → 构建 npm | 需勾选「使用 npm 模块」 |
| `package.json` | 依赖声明 `antd-mini` | 锁版本，避免构建结果漂移 |
| `miniprogram_npm` | 构建产物目录 | 不提交/不手改，随构建生成 |

## 使用规范

1. 依赖安装后先构建再运行：未构建时控制台报"找不到组件"，页面直接白屏，容易被误判为组件用法错误。
2. 每次升级 `antd-mini` 后必须重新构建：旧产物与新源码混用会出现样式缺失、属性失效等异常。
3. 微信需要勾选「使用 npm 模块」并确认工具里已安装依赖，否则构建入口不可用。
4. 依赖版本要锁定（`package-lock` 提交到仓库），避免不同同学构建出不同产物。
5. `miniprogram_npm` 目录不要手改、不要提交到仓库（若团队约定提交则必须与锁文件同一次变更）。
6. CI 或多人协作时，构建结果不一致优先怀疑：依赖未装全、锁文件未同步、IDE 缓存未清理。
7. 构建后如果组件仍不渲染，检查 `usingComponents` 路径是否写到了 `es/Xxx/index`，以及页面 json 是否在正确的分包目录。
8. 支付宝与微信的构建命令与产物目录名不同，双端项目要分别构建并分别回归；微信端的 `antd-mini` 支持为 beta，构建后若个别组件不可用，先确认该组件在当前版本是否已支持微信端。
9. `usingComponents` 指向的是 `es` 目录（如 `antd-mini/es/Button/index`），构建后要确认产物里 `es` 路径完整；不要改成 `lib` 或其他目录规避报错。

## 反例

```json
// 错误：路径只写到组件目录，构建后仍无法解析
{ "usingComponents": { "ant-button": "antd-mini/es/Button" } }
```

```text
// 错误：改了 package.json 版本但没重新构建，运行的是旧产物
antd-mini: ^2.20.0 -> ^2.30.0（未执行构建）
```

## 示例

```json
// package.json：锁定版本，构建结果可复现（具体版本号以实际安装为准）
{
  "dependencies": {
    "antd-mini": "^2.0.0"
  }
}
```

```json
// pages/order/index.json：构建完成后，路径指到 es/Xxx/index
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-button": "antd-mini/es/Button/index",
    "ant-list": "antd-mini/es/List/index",
    "ant-list-item": "antd-mini/es/List/ListItem/index"
  }
}
```

```text
// 构建步骤（按端执行其一）
// 支付宝：IDE 菜单 → npm 构建 → 确认生成 miniprogram_npm
// 微信：工具 → 构建 npm（先勾选「使用 npm 模块」）→ 确认生成 miniprogram_npm
```
