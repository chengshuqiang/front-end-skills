---
skill: ant-design-mini
title: 分包
category: 性能与分包
names: [分包]
summary: 低频页面拆到分包，antd-mini 组件随页面所属分包引入，主包只留首屏必需
---

# `分包`

> Ant Design Mini（ant-design-mini）· 分类：性能与分包
> 返回目录：[index.md](../index.md)

## 用途

把低频页面与其依赖的组件一起拆进分包，压缩主包体积、缩短首屏加载时间。`antd-mini` 按 `es/Xxx/index` 引入时，组件代码会跟随引用它的页面进入对应分包——前提是引入方式正确、声明写在对的页面里。

## 何时使用 / 何时不用

**用**
- 主包接近体积上限（各平台限制不同，以平台文档为准）。
- 低频页面（设置、协议、活动详情、结果页）可独立成包。
- 重型组件（`ImageUploader`、`Calendar`）只在个别页面使用。

**不用**
- 只有两三个页面、体积远未触顶：过早拆分增加预下载配置与路径维护成本。
- 首屏页面依赖的组件：必须留在主包，否则首屏要等分包下载。

## 关键 API

| `属性 / 事件` | `说明与取值` | `默认值或注意事项` |
| --- | --- | --- |
| `subPackages` / `subpackages` | 分包配置（字段名两端不同） | 以目标平台配置为准 |
| `root` | 分包根目录 | 页面路径必须落在该目录下 |
| `preloadRule` | 分包预下载规则（微信） | 与首屏体验强相关 |
| `usingComponents` | 页面级组件声明 | 声明在分包页面的 json 里 |

## 使用规范

1. `usingComponents` 只写在真正使用组件的页面 json 里，不要全量声明进 `app.json`，否则全部进主包。
2. 分包页面路径必须真实落在 `root` 目录下，路径错位会导致页面找不到或组件解析失败。
3. 组件被主包与分包页面同时使用时它会进主包：要么统一留主包，要么把主包引用改成按需加载。
4. 分包之间不能互相引用组件与工具代码，公共逻辑提到主包或独立 npm 包。
5. `preloadRule` 只预下载高频分包，不要预下载全部，会拖慢首屏。
6. 按路径从 `antd-mini/es` 导入的只有工具与混入（如 `createForm`），且只在真正使用的页面/组件里导入，避免公共入口连带引入；组件本身靠 `usingComponents` 声明。拆分后用包体积分析确认效果，两端统计口径不同。

## 反例

```json
// 错误：把全部组件声明进 app.json，所有组件代码都进主包
{ "usingComponents": { "ant-button": "antd-mini/es/Button/index", "ant-calendar": "antd-mini/es/Calendar/index" } }
```

```json
// 错误：分包 root 是 packageA，但页面路径写在 pages/ 下，页面找不到
{ "subPackages": [{ "root": "packageA", "pages": ["pages/settings/index"] }] }
```

## 示例

```json
// app.json：主包只留首屏页面，低频页面进分包
{
  "pages": ["pages/home/index", "pages/goods/index"],
  "subPackages": [
    { "root": "packageUser", "pages": ["settings/index", "profile/index"] }
  ],
  "preloadRule": {
    "pages/home/index": { "network": "all", "packages": ["packageUser"] }
  }
}
```

```json
// packageUser/settings/index.json：组件声明在分包页面里
{
  "styleIsolation": "apply-shared",
  "usingComponents": {
    "ant-list": "antd-mini/es/List/index",
    "ant-list-item": "antd-mini/es/List/ListItem/index",
    "ant-switch": "antd-mini/es/Switch/index"
  }
}
```
