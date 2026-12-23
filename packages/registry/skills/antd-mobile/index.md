# Ant Design Mobile 目录

> 选型索引：先在本文件确认「用哪个」，再打开 `references/<file>.md` 看该条目的完整规范。
> 何时使用、通用规范、代码模板与自检清单见 [SKILL.md](SKILL.md)；本文件只负责"用哪个"，具体写法见对应 reference。

## 使用顺序

1. 在下方分类中按业务意图锁定条目。
2. 打开该条目对应的 `references/<file>.md`，按"用途 / 何时使用 / 关键 API / 使用规范 / 反例 / 示例"实施。
3. 完成后对照 [SKILL.md](SKILL.md) 的自检清单逐条确认。

## 命令式 API

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `ActionSheet.show({ actions })` | 底部动作面板，actions 项含 key/text/danger/onClick | [action-sheet-show-actions.md](references/action-sheet-show-actions.md) |
| `Dialog.alert({ content })` | 单按钮提示（错误详情、规则说明） | [dialog-alert-content.md](references/dialog-alert-content.md) |
| `Dialog.confirm({ content` / `onConfirm })` | 二次确认，返回 Promise | [dialog-confirm-content-on-confirm.md](references/dialog-confirm-content-on-confirm.md) |
| `Modal.confirm({ content })` | 需要标题/图片区的强确认 | [modal-confirm-content.md](references/modal-confirm-content.md) |
| `Toast.clear()` | 主动关闭当前 Toast（如跳转前清理） | [toast-clear.md](references/toast-clear.md) |
| `Toast.show(content)` | 一行文案的轻提示 | [toast-show-content.md](references/toast-show-content.md) |
| `usePropsValue` / `useMutationObserver` | 仅组件内部实现使用，业务侧不引入 | [use-props-value.md](references/use-props-value.md) |

## 反馈

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `ActionSheet` | 底部动作列表（更多操作、分享渠道），actions 带 key/text/danger | [action-sheet.md](references/action-sheet.md) |
| `CenterPopup` | 居中弹窗（活动弹窗、简单表单），bodyStyle 定宽高 | [center-popup.md](references/center-popup.md) |
| `Dialog` | 二次确认、强提示，visible 受控或命令式 Dialog.confirm | [dialog.md](references/dialog.md) |
| `FloatingBubble` | 可拖动悬浮球（客服、回到顶部），axis 限制拖动方向 | [floating-bubble.md](references/floating-bubble.md) |
| `InfiniteScroll` | 列表底部无限加载，loadMore 返回 Promise，hasMore 控制是否继续 | [infinite-scroll.md](references/infinite-scroll.md) |
| `Loading` | 行内加载指示（按钮旁、区块内） | [loading.md](references/loading.md) |
| `Mask` | 自定义遮罩（引导、遮罩层配合自定义浮层） | [mask.md](references/mask.md) |
| `Modal` | 带标题区/图片区的强化确认，命令式 Modal.confirm | [modal.md](references/modal.md) |
| `Popover` | 气泡提示（说明、快捷操作），trigger 用 click 适配移动端 | [popover.md](references/popover.md) |
| `Popup` | 自定义浮层容器（筛选面板、详情半屏），visible + onMaskClick 关闭，position 选方向，bodyStyle 定高度 | [popup.md](references/popup.md) |
| `PullToRefresh` | 列表顶部下拉刷新，onRefresh 必须返回 Promise，结束后再收起 | [pull-to-refresh.md](references/pull-to-refresh.md) |
| `SwipeAction` | 列表行左右滑动操作（删除、置顶），一个方向只放 1~2 个动作 | [swipe-action.md](references/swipe-action.md) |
| `Toast` | 操作结果轻提示，Toast.show({ content }) 默认 2000ms，需要更久再传 duration | [toast.md](references/toast.md) |

## 布局

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `AutoCenter` | 大屏 H5 / 平板上的内容居中，限制 maxWidth | [auto-center.md](references/auto-center.md) |
| `Card` | 信息块分组，title + extra 右侧操作，内容区放自定义节点 | [card.md](references/card.md) |
| `Collapse` | 折叠面板（筛选条件、FAQ），Collapse.Panel 用 key + title | [collapse.md](references/collapse.md) |
| `Ellipsis` | 多行文本截断，rows 控制行数，expandText 提供展开 | [ellipsis.md](references/ellipsis.md) |
| `FloatingPanel` | 地图/大图页的可拖拽浮动面板，anchors 必须升序且随视口重算 | [floating-panel.md](references/floating-panel.md) |
| `Footer` | 页面底部说明、版本号、协议链接 | [footer.md](references/footer.md) |
| `Grid` | 九宫格入口，columns 固定列数，子项用 GridItem | [grid.md](references/grid.md) |
| `List` / `List.Item` | 移动端最常见的行列表：prefix 图标、description 副文案、extra 右侧值、arrow 表示可进入 | [list.md](references/list.md) |
| `Result` | 流程结果页（提交成功、审核中），status + title + description，下方放操作按钮 | [result.md](references/result.md) |
| `Space` | 元素间统一间距，direction、align、justify、wrap | [space.md](references/space.md) |

## 数据展示

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Avatar` | 用户头像，src + fallback 兜底图 | [avatar.md](references/avatar.md) |
| `Badge` | 未读数、状态点，content 传数字，超过 99 自己截断成 99+ | [badge.md](references/badge.md) |
| `Calendar` | 整月日历（签到、排期），selectionMode + value，renderLabel 自定义标记 | [calendar.md](references/calendar.md) |
| `ImageViewer` | 点击图片查看大图，多图用 ImageViewer.Multi | [image-viewer.md](references/image-viewer.md) |
| `Image` | 列表图片统一用它，lazy 开启懒加载、fit 控制裁切 | [image.md](references/image.md) |
| `List` / `Card` / `Steps` / `Tabs` | 展示型复用同上（见布局与导航章节），展示态不要绑业务副作用 | [list-1.md](references/list-1.md) |
| `ProgressBar` | 线性进度（上传、额度），percent 受控，text 显示百分比 | [progress-bar.md](references/progress-bar.md) |
| `ProgressCircle` | 环形进度（评分、完成度），percent 0~100 | [progress-circle.md](references/progress-circle.md) |
| `Skeleton` | 首屏与列表加载占位，animated 开启呼吸，结构用 Skeleton.Title / Skeleton.Paragraph 组合 | [skeleton.md](references/skeleton.md) |
| `Swiper` | 轮播 Banner，autoplay + loop + indicator，需要回调时用 onIndexChange | [swiper.md](references/swiper.md) |
| `Tag` | 状态标签，color 与业务状态语义绑定并在全站统一 | [tag.md](references/tag.md) |

## 通用

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Button` | 用 color、fill、size、block 表达操作层级，提交按钮加 loading 防重复点击 | [button.md](references/button.md) |
| `ConfigProvider` | 根节点包裹，提供 locale（如 zhCN）与 theme CSS 变量 | [config-provider.md](references/config-provider.md) |
| `Divider` | 内容分隔，带文案时用 contentPosition 控制文案位置 | [divider.md](references/divider.md) |
| `ErrorBlock` | 空态 / 异常页，用 status（empty/disconnected/busy/default）选内置插画 | [error-block.md](references/error-block.md) |
| `Icon` | 图标来自 antd-mobile-icons 包，import { SearchOutline } from 'antd-mobile-icons' 后传给 icon 属性 | [icon.md](references/icon.md) |
| `NoticeBar` | 顶部公告、活动说明，长文案开 wrap 换行 | [notice-bar.md](references/notice-bar.md) |
| `SafeArea` | 底部固定栏、TabBar 下方占位，position="bottom | [safe-area.md](references/safe-area.md) |
| `WaterMark` | 敏感页面水印（工号、手机号后四位），fullPage 铺满 | [water-mark.md](references/water-mark.md) |

## 数据录入

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `CalendarPicker` | 日历式选择，selectionMode 选 single/range | [calendar-picker.md](references/calendar-picker.md) |
| `CascadePicker` | 级联选择（省市区），options 为树形结构 | [cascade-picker.md](references/cascade-picker.md) |
| `CheckList` | 整行可点的勾选列表，多选必须写 multiple，onChange 拿到完整新值 | [check-list.md](references/check-list.md) |
| `Checkbox` | 多选，多选项用 Checkbox.Group 的 value + onChange 批量受控 | [checkbox.md](references/checkbox.md) |
| `DatePicker` | 日期选择，visible 受控 + onConfirm 回填，precision 控制到日/月/时分 | [date-picker.md](references/date-picker.md) |
| `FilePicker` | 选择本地文件（非图片），accept 限定类型 | [file-picker.md](references/file-picker.md) |
| `Form` / `Form.Item` / `Form.Header` | 表单容器：Form 用 useForm() 拿到实例，Form.Item 配 name + rules + label，分组标题用 Form.Header | [form.md](references/form.md) |
| `ImageUploader` | 图片上传，maxCount 限制数量，upload 返回 Promise，value 受控 | [image-uploader.md](references/image-uploader.md) |
| `Input` | 单行输入，clearable 开启清除，type 指定 number/tel 唤起对应键盘 | [input.md](references/input.md) |
| `NumberKeyboard` | 金额、验证码数字键盘，visible 受控，onInput / onDelete 处理按键 | [number-keyboard.md](references/number-keyboard.md) |
| `PasswordInput` | 支付密码、验证码分格输入，length 固定位数 | [password-input.md](references/password-input.md) |
| `Picker` | 单列/多列滚动选择（城市、时长），columns 传数据，visible 受控 | [picker.md](references/picker.md) |
| `Radio` | 互斥单选，用 Radio.Group 受控 | [radio.md](references/radio.md) |
| `Rate` | 评分，count 控制星数，onChange 提交评分 | [rate.md](references/rate.md) |
| `SearchBar` | 搜索入口，onSearch 提交、onChange 只更新输入态 | [search-bar.md](references/search-bar.md) |
| `Selector` | 标签式多选/单选（筛选、偏好），options 为 { label, value }[]，multiple 控制多选，columns 控制列数 | [selector.md](references/selector.md) |
| `Slider` | 连续数值区间（价格、时长），min/max/step 显式给 | [slider.md](references/slider.md) |
| `Stepper` | 数量增减，min/max 必须设，digits 控制小数位 | [stepper.md](references/stepper.md) |
| `Switch` | 即时生效的开关（通知、免打扰），onChange 里直接提交并按结果回滚 | [switch.md](references/switch.md) |
| `TextArea` | 多行输入，rows 定初始高度、autoSize 自适应、showCount + maxLength 给字数提示 | [text-area.md](references/text-area.md) |

## 导航

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `CapsuleTabs` | 胶囊样式的二级筛选（订单状态） | [capsule-tabs.md](references/capsule-tabs.md) |
| `IndexBar` | 通讯录式字母索引，IndexBar.Panel 的 index 为字母 | [index-bar.md](references/index-bar.md) |
| `JumboTabs` | 大标题式分栏，用于内容型页面（详情、介绍） | [jumbo-tabs.md](references/jumbo-tabs.md) |
| `NavBar` | 每个二级页顶部标题栏 | [nav-bar.md](references/nav-bar.md) |
| `Pagination` | 长列表的页码浏览（PC 风格浏览场景），total + current + onChange | [pagination.md](references/pagination.md) |
| `SideBar` | 左右分栏的分类导航，activeKey + onChange 受控，右侧内容跟着切 | [side-bar.md](references/side-bar.md) |
| `Steps` | 流程进度（下单、审核），current 受控，每步写 title + description | [steps.md](references/steps.md) |
| `TabBar` | App 级底部主导航，activeKey + onChange，每项配 icon 与 title | [tab-bar.md](references/tab-bar.md) |
| `Tabs` | 页内内容分栏，受控 activeKey | [tabs.md](references/tabs.md) |
