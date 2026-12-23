# Ant Design React 目录

> 选型索引：先在本文件确认「用哪个」，再打开 `references/<file>.md` 看该条目的完整规范。
> 本 skill 何时使用：Ant Design（React）开发规范与用法：6 大类组件的选用与写法、Form.useForm/useWatch/Item.useStatus、theme.useToken、App.useApp、message/notification/Modal 的 hook 版本、Grid.useBreakpoint、Tab

## 通用与布局

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Affix` | 长页面吸顶工具栏 | [affix.md](references/affix.md) |
| `App` | 包在 ConfigProvider 内、业务组件外，提供带上下文的 message/notification/modal | [app.md](references/app.md) |
| `Button` | 触发单一动作 | [button.md](references/button.md) |
| `ConfigProvider` | 应用根节点唯一实例，集中配 locale、theme.algorithm、theme.token、componentSize | [config-provider.md](references/config-provider.md) |
| `Divider` | 分区与列表分隔 | [divider.md](references/divider.md) |
| `Flex` | 一维排列首选 | [flex.md](references/flex.md) |
| `FloatButton` | 全局悬浮入口（FloatButton.BackTop、帮助中心） | [float-button.md](references/float-button.md) |
| `Grid` / `Row/Col` | 二维栅格：Row gutter={[16, 16]} + Col xs={24} md={12} lg={8} | [grid.md](references/grid.md) |
| `Icon` | 从 @ant-design/icons 具名导入（import { PlusOutlined } from '@ant-design/icons'），随按钮用时走组件 icon … | [icon.md](references/icon.md) |
| `Layout` | 中后台整页骨架：Layout > Sider + Layout > Header/Content/Footer | [layout.md](references/layout.md) |
| `Space.Compact` | 输入框 + 下拉 + 按钮的紧贴组合（搜索栏、分段输入） | [space-compact.md](references/space-compact.md) |
| `Space` | 按钮组、标签组等需要统一间距的位置 | [space.md](references/space.md) |
| `Splitter` | 左右/上下分栏拖拽（编辑器、对比页） | [splitter.md](references/splitter.md) |
| `Typography` / `Title/Text/Paragraph/Link` | 文本排版统一走它：省略用 ellipsis={{ tooltip: true }}，复制用 copyable，二次确认编辑用 editable | [typography.md](references/typography.md) |
| `Watermark` | 内部/敏感数据区域加水印 | [watermark.md](references/watermark.md) |

## 反馈

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Alert` | 页面级常驻提示（表单说明、风险告知） | [alert.md](references/alert.md) |
| `Drawer` | 侧滑面板（筛选、二级详情、大表单） | [drawer.md](references/drawer.md) |
| `Message` | 轻量操作反馈（保存成功） | [message.md](references/message.md) |
| `Modal` | 需要阻断流程的确认/表单 | [modal.md](references/modal.md) |
| `Notification` | 系统级通知（异步任务完成、告警） | [notification.md](references/notification.md) |
| `Popconfirm` | 行内二次确认（删除、撤销） | [popconfirm.md](references/popconfirm.md) |
| `Progress` | 进度与占比 | [progress.md](references/progress.md) |
| `Result` | 结果页（成功/404/500/无权限） | [result.md](references/result.md) |
| `Skeleton` | 首屏骨架屏 | [skeleton.md](references/skeleton.md) |
| `Spin` | 局部/整页加载 | [spin.md](references/spin.md) |

## 导航

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Anchor` | 长文档/长表单页内跳转 | [anchor.md](references/anchor.md) |
| `Breadcrumb` | 层级 ≥3 页面的位置导航 | [breadcrumb.md](references/breadcrumb.md) |
| `Dropdown` | 操作收纳（行内"更多"、批量操作） | [dropdown.md](references/dropdown.md) |
| `Menu` | 侧边/顶部主导航 | [menu.md](references/menu.md) |
| `Pagination` | 列表分页 | [pagination.md](references/pagination.md) |
| `Steps` | 流程进度（审批流、向导） | [steps.md](references/steps.md) |
| `Tabs` | 同页多视图切换 | [tabs.md](references/tabs.md) |

## hooks / 实例 API / 图标

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `@ant-design/icons` | 图标具名导入 | [ant-design-icons.md](references/ant-design-icons.md) |
| `App.useApp()` | 业务组件里获取上下文版 message/notification/modal，是反馈的唯一推荐入口 | [app-use-app.md](references/app-use-app.md) |
| `Form.Item.useStatus()` | 自定义受控控件内部读 status（success/error/warning）与 errors，做自定义边框与错误图标 | [form-item-use-status.md](references/form-item-use-status.md) |
| `Form.useForm()` | 组件内拿表单实例：const [form] = Form.useForm<T>() | [form-use-form.md](references/form-use-form.md) |
| `Form.useWatch(name` / `form)` | 监听单个字段驱动联动（显隐、请求参数、合计），替代手写 onValuesChange + state | [form-use-watch-name-form.md](references/form-use-watch-name-form.md) |
| `Grid.useBreakpoint()` | 需要在 JS 里按断点分支（图表高度、列数计算）时使用，返回 { xs, sm, md, lg, xl, xxl } | [grid-use-breakpoint.md](references/grid-use-breakpoint.md) |
| `message.useMessage()` / `notification.useNotification()` / `Modal.useModal()` | 无 App 场景（独立组件、微前端局部）时使用：取 [api, contextHolder] 并把 contextHolder 渲染在该组件树里 | [message-use-message.md](references/message-use-message.md) |
| `Table.useTable()` | 5.24+ 的表格实例，用于命令式 scrollTo、重置滚动与选择 | [table-use-table.md](references/table-use-table.md) |
| `theme.useToken()` | 读当前 token 写内联样式（colorPrimary、borderRadius、padding），深色适配取 colorBgContainer | [theme-use-token.md](references/theme-use-token.md) |

## 数据录入

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `AutoComplete` | 允许自由值的输入联想（搜索历史、邮箱后缀） | [auto-complete.md](references/auto-complete.md) |
| `Cascader` | 多级联动（省市区、类目） | [cascader.md](references/cascader.md) |
| `Checkbox` | 多选、批量选择 | [checkbox.md](references/checkbox.md) |
| `ColorPicker` | 主题色/标签色选择 | [color-picker.md](references/color-picker.md) |
| `DatePicker` | 单个日期用 DatePicker、区间用 RangePicker | [date-picker.md](references/date-picker.md) |
| `Form` / `Form.Item` / `Form.List` / `Form.ErrorList` | 字段必须由 Form.Item name 托管 | [form.md](references/form.md) |
| `InputNumber` | 数值项（金额、数量） | [input-number.md](references/input-number.md) |
| `Input` / `Input.TextArea` / `Input.Search` / `Input.Password` / `Input.OTP` | 普通文本用 Input（allowClear + maxLength） | [input.md](references/input.md) |
| `Mentions` | 评论/@ 人 | [mentions.md](references/mentions.md) |
| `Radio` | 少量互斥选项（≤5） | [radio.md](references/radio.md) |
| `Rate` | 评分 | [rate.md](references/rate.md) |
| `Segmented` | 少量互斥视图切换（日/周/月） | [segmented.md](references/segmented.md) |
| `Select` | 从固定/远程集合中选 | [select.md](references/select.md) |
| `Slider` | 范围筛选（价格区间、阈值） | [slider.md](references/slider.md) |
| `Switch` | 立即生效的开关（启用/停用） | [switch.md](references/switch.md) |
| `TimePicker` | 时间点/时间段 | [time-picker.md](references/time-picker.md) |
| `Transfer` | 两栏穿梭分配（权限、成员） | [transfer.md](references/transfer.md) |
| `TreeSelect` | 树形选择（部门、类目） | [tree-select.md](references/tree-select.md) |
| `Upload` | 文件上传 | [upload.md](references/upload.md) |

## 数据展示

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Avatar` | 用户/机器人头像 | [avatar.md](references/avatar.md) |
| `Badge` | 未读数、状态点 | [badge.md](references/badge.md) |
| `Calendar` | 日历视图（排班、日程） | [calendar.md](references/calendar.md) |
| `Card` | 内容分组容器 | [card.md](references/card.md) |
| `Carousel` | 轮播（Banner、引导图） | [carousel.md](references/carousel.md) |
| `Collapse` | 折叠分组（FAQ、筛选面板） | [collapse.md](references/collapse.md) |
| `Descriptions` | 详情页字段陈列 | [descriptions.md](references/descriptions.md) |
| `Empty` | 空数据占位 | [empty.md](references/empty.md) |
| `Image` | 图片展示与预览 | [image.md](references/image.md) |
| `List` | 轻量列表（消息、日志） | [list.md](references/list.md) |
| `Popover` | 富内容浮层（详情、小表单） | [popover.md](references/popover.md) |
| `QRCode` | 分享链接/小程序码 | [qrcode.md](references/qrcode.md) |
| `Statistic` | 指标卡数字 | [statistic.md](references/statistic.md) |
| `Table` | 数据表格 | [table.md](references/table.md) |
| `Tag` | 状态/分类标记 | [tag.md](references/tag.md) |
| `Timeline` | 时间轴、操作日志 | [timeline.md](references/timeline.md) |
| `Tooltip` | 文字提示（截断说明、图标释义） | [tooltip.md](references/tooltip.md) |
| `Tour` | 新手引导 | [tour.md](references/tour.md) |
| `Tree` | 层级数据（目录、组织架构） | [tree.md](references/tree.md) |
| `Typography` / `Title/Text/Paragraph/Link` | 正文与标题排版 | [typography-1.md](references/typography-1.md) |
