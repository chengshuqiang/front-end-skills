# qiankun 微前端 目录

> 选型索引：先在本文件确认「用哪个」，再打开 `references/<file>.md` 看该条目的完整规范。
> 何时使用、通用规范、代码模板与自检清单见 [SKILL.md](SKILL.md)；本文件只负责"用哪个"，具体写法见对应 reference。

## 使用顺序

1. 在下方分类中按业务意图锁定条目。
2. 打开该条目对应的 `references/<file>.md`，按"用途 / 何时使用 / 关键 API / 使用规范 / 反例 / 示例"实施。
3. 完成后对照 [SKILL.md](SKILL.md) 的自检清单逐条确认。

## 路由与资源路径

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `activeRule` | 路由匹配规则，用前缀字符串或函数 | [active-rule.md](references/active-rule.md) |
| `base` | 子应用 router 的 base（history 模式）设为部署前缀 | [base.md](references/base.md) |
| `container` | 基座内承载子应用的容器选择器或 DOM | [container.md](references/container.md) |
| `devServer CORS` | 子应用开发服务器必须 headers: { 'Access-Control-Allow-Origin': '*' } | [dev-server-cors.md](references/dev-server-cors.md) |
| `entry` | 子应用入口地址：开发用 //localhost:8081，生产用 CDN 绝对地址 | [entry.md](references/entry.md) |
| `getPublicPath` / `getTemplate` | start 的 2.x 高级选项：改写资源基础路径（返回值必须以 / 结尾）、幂等注入 HTML 模板内容 | [get-public-path-get-template.md](references/get-public-path-get-template.md) |
| `publicPath` | 生产填部署绝对路径，开发填 devServer 根路径，并结合注入变量兜底 | [public-path.md](references/public-path.md) |

## 异常与工具 API

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `addGlobalUncaughtErrorHandler(handler)` | 全局兜底：子应用加载失败、JS 执行异常时提示用户并提供重试 | [add-global-uncaught-error-handler-handler.md](references/add-global-uncaught-error-handler-handler.md) |
| `importEntry(url)` | 需要自己解析子应用 HTML 入口（自定义加载流程）时用，来自 import-html-entry | [import-entry-url.md](references/import-entry-url.md) |
| `removeGlobalUncaughtErrorHandler(handler)` | 基座卸载 / 热更新前移除已注册的处理器 | [remove-global-uncaught-error-handler-handler.md](references/remove-global-uncaught-error-handler-handler.md) |
| `runAfterFirstMounted(effect)` | 首个子应用挂载后执行基座级初始化（埋点、预取下一应用） | [run-after-first-mounted-effect.md](references/run-after-first-mounted-effect.md) |
| `setDefaultMountApp(link)` | 访问基座根路径时默认跳转的子应用路由 | [set-default-mount-app-link.md](references/set-default-mount-app-link.md) |

## 生命周期钩子

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `afterMount` | 挂载后：关闭 loading、上报性能、通知子应用初始化完成 | [after-mount.md](references/after-mount.md) |
| `afterUnmount` | 卸载后：清空容器节点、恢复基座布局、再次进入时重置缓存 | [after-unmount.md](references/after-unmount.md) |
| `beforeLoad` | 加载子应用资源前：埋点、按权限拦截加载、记录开始时间 | [before-load.md](references/before-load.md) |
| `beforeMount` | 挂载前：基座级 loading、设置 props 附加数据 | [before-mount.md](references/before-mount.md) |
| `beforeUnmount` | 卸载前：保存子应用页面状态、清理基座侧针对该应用的副作用 | [before-unmount.md](references/before-unmount.md) |

## 子应用契约与注入变量

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `bootstrap` / `mount` / `unmount` | 子应用入口必须导出三个生命周期（UMD 格式），mount 接收 props（含 container、name、onGlobalStateChange 等） | [bootstrap.md](references/bootstrap.md) |
| `window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__` | 拼接静态资源地址（图片、字体、子应用内动态 import） | [window-injected-public-path-by-qiankun.md](references/window-injected-public-path-by-qiankun.md) |
| `window.__POWERED_BY_QIANKUN__` | 判断是否被基座加载：为 false 时走独立渲染分支，为 true 时由 mount 驱动 | [window-powered-by-qiankun.md](references/window-powered-by-qiankun.md) |
| `window.__QIANKUN_DEVELOPMENT__` | 判断是否 qiankun 开发模式，用于输出调试信息 | [window-qiankun-development.md](references/window-qiankun-development.md) |

## 沙箱与样式隔离

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `excludeAssetFilter` | 把特定第三方脚本排除在沙箱执行之外（如地图 SDK） | [exclude-asset-filter.md](references/exclude-asset-filter.md) |
| `prefetch` | prefetch: 'all' 或传子应用名数组 / 函数，按优先级预加载 | [prefetch.md](references/prefetch.md) |
| `sandbox.experimentalStyleIsolation` | 给子应用样式加前缀，避免全局 CSS 污染基座 | [sandbox-experimental-style-isolation.md](references/sandbox-experimental-style-isolation.md) |
| `sandbox` | start({ sandbox: true }) 开启 JS 沙箱，隔离子应用全局变量 | [sandbox.md](references/sandbox.md) |
| `singular` | 同一时间只允许一个子应用实例，防止重复挂载 | [singular.md](references/singular.md) |

## 全局状态

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `initGlobalState(state)` | 基座初始化全局状态，返回 MicroAppStateActions | [init-global-state-state.md](references/init-global-state-state.md) |
| `offGlobalStateChange()` | 取消当前应用的全部全局状态订阅 | [off-global-state-change.md](references/off-global-state-change.md) |
| `onGlobalStateChange(cb` / `immediate?)` | 订阅全局状态变更 | [on-global-state-change-cb-immediate.md](references/on-global-state-change-cb-immediate.md) |
| `setGlobalState(state)` | 更新全局状态（浅合并），基座与子应用都可调用 | [set-global-state-state.md](references/set-global-state-state.md) |

## 通信与 props

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `跨应用业务通信` | 走接口或全局状态中的少量字段 | [item.md](references/item.md) |
| `loadMicroApp` | 微件场景按需传参，更新参数用返回实例的 update | [load-micro-app.md](references/load-micro-app.md) |
| `props` | 传基座能力：getToken()、navigate()、onGlobalStateChange 等函数 | [props.md](references/props.md) |

## 注册与启动

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `loadMicroApp(app` / `configuration?` / `lifeCycles?)` | 手动加载场景：弹窗、侧边微件、非路由页 | [load-micro-app-app-configuration-life-cycles.md](references/load-micro-app-app-configuration-life-cycles.md) |
| `prefetchApps(apps` / `importEntryOpts?)` | 空闲时预加载指定子应用资源，降低首次切换白屏 | [prefetch-apps-apps-import-entry-opts.md](references/prefetch-apps-apps-import-entry-opts.md) |
| `registerMicroApps(apps` / `lifeCycles?)` | 基座路由分发的主入口：每项写 name（唯一）、entry、container、activeRule，需要传数据时加 props | [register-micro-apps-apps-life-cycles.md](references/register-micro-apps-apps-life-cycles.md) |
| `start(opts?)` | 启动 qiankun，可传 prefetch、sandbox、singular、excludeAssetFilter | [start-opts.md](references/start-opts.md) |
