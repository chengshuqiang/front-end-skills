# Ant Design Mini 目录

> 选型索引：先在本文件确认「用哪个」，再打开 `references/<file>.md` 看该条目的完整规范。
> 何时使用、通用规范、代码模板与自检清单见 [SKILL.md](SKILL.md)；本文件只负责"用哪个"，具体写法见对应 reference。

## 使用顺序

1. 在下方分类中按业务意图锁定条目。
2. 打开该条目对应的 `references/<file>.md`，按"用途 / 何时使用 / 关键 API / 使用规范 / 反例 / 示例"实施。
3. 完成后对照 [SKILL.md](SKILL.md) 的自检清单逐条确认。

## 反馈

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `ActionSheet` | 底部动作列表，actions 每项带文本，危险动作再走二次确认 | [action-sheet.md](references/action-sheet.md) |
| `Dialog` | 二次确认对话框，受控组件：visible + footer 按钮，或支付宝原生 my.confirm | [dialog.md](references/dialog.md) |
| `Loading` | 行内/整块加载指示 | [loading.md](references/loading.md) |
| `Mask` | 自定义遮罩（引导、自定义浮层配合） | [mask.md](references/mask.md) |
| `Modal` | 带标题与内容的模态框，visible 受控 | [modal.md](references/modal.md) |
| `Popover` | 气泡说明、快捷操作，点击触发 | [popover.md](references/popover.md) |
| `Popup` | 自定义浮层（筛选、详情半屏），visible + onClose 受控，position 选方向 | [popup.md](references/popup.md) |
| `SwipeAction` | 列表行滑动操作，左右各限制 1~2 个动作 | [swipe-action.md](references/swipe-action.md) |
| `Toast` | 轻提示：受控组件用 visible + duration，轻量场景用 my.showToast | [toast.md](references/toast.md) |

## 数据展示

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Avatar` | 头像，提供 src 与兜底文案/图 | [avatar.md](references/avatar.md) |
| `Badge` | 未读数、状态点，数字超过 99 由业务截断为 99+ | [badge.md](references/badge.md) |
| `CheckList` | 列表式单选/多选（地址、支付方式），items + 值受控 | [check-list.md](references/check-list.md) |
| `Ellipsis` | 多行文本截断，设置显示行数并支持展开 | [ellipsis.md](references/ellipsis.md) |
| `Empty` | 列表/搜索空态，文案要说清是"空数据"还是"筛选无结果 | [empty.md](references/empty.md) |
| `GuideTour` | 新手引导分步高亮，steps 声明 + 当前步受控 | [guide-tour.md](references/guide-tour.md) |
| `IndexBar` | 字母/首字索引（通讯录、城市） | [index-bar.md](references/index-bar.md) |
| `NoticeBar` | 顶部公告、活动说明，长文案需要滚动或换行能力 | [notice-bar.md](references/notice-bar.md) |
| `ProgressBar` | 线性进度（上传、额度），百分比受控 | [progress-bar.md](references/progress-bar.md) |
| `ProgressCircle` | 环形进度（完成度），小尺寸时不放长文案 | [progress-circle.md](references/progress-circle.md) |
| `Skeleton` | 首屏与列表占位，结构与真实内容一致 | [skeleton.md](references/skeleton.md) |
| `Tag` | 状态标签，颜色与业务状态在全站一一对应 | [tag.md](references/tag.md) |

## 通用

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Button` | 主操作用 type="primary"，次要 type="default"/text，危险操作叠 danger 布尔属性 | [button.md](references/button.md) |
| `ConfigProvider` | 统一主题与语言，能力有限，仅在安装版本支持时使用 | [config-provider.md](references/config-provider.md) |
| `Container` | 页面通用内容容器，负责统一内边距与背景 | [container.md](references/container.md) |
| `Divider` | 内容分隔，direction 控制横竖 | [divider.md](references/divider.md) |
| `Footer` | 底部说明、版权、协议入口 | [footer.md](references/footer.md) |
| `Icon` | 用 type 取内置图标，size/color 与文字基线对齐 | [icon.md](references/icon.md) |
| `SafeArea` | iPhone 底部安全区占位，放在固定底栏之后 | [safe-area.md](references/safe-area.md) |
| `Terms` | 登录/支付前的协议勾选，未勾选时点击主按钮用 my.showToast 提示 | [terms.md](references/terms.md) |
| `WhiteSpace` | 统一垂直留白，size 分级 | [white-space.md](references/white-space.md) |

## 数据录入

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Calendar` | 整月日历（签到、排期），value + onChange | [calendar.md](references/calendar.md) |
| `Checkbox` / `CheckboxGroup` | 多选，整组用 CheckboxGroup 的 value + onChange 受控 | [checkbox.md](references/checkbox.md) |
| `DatePicker` | 日期选择，visible 受控 + 确认回填，精度按业务选到日/月/时 | [date-picker.md](references/date-picker.md) |
| `FilePicker` | 非图片文件选择，限制类型与数量 | [file-picker.md](references/file-picker.md) |
| `Form` / `Form.Item` | Form 上声明 rules 与 initialValues，FormItem 用 name 绑定字段、label 显示标题、required 显示必填星号 | [form.md](references/form.md) |
| `ImageUploader` | 图片上传，maxCount 限制数量，上传实现通过属性注入（以安装版本为准） | [image-uploader.md](references/image-uploader.md) |
| `Input` | 单行输入，value + onChange 受控，按内容选 type（文本/数字/密码）唤起对应键盘 | [input.md](references/input.md) |
| `NumberKeyboard` | 金额、验证码数字键盘，visible 受控，按键回调累加到字段 | [number-keyboard.md](references/number-keyboard.md) |
| `Picker` | 单/多列滚动选择，visible 受控 + onOk 回填（属性名以安装版本为准） | [picker.md](references/picker.md) |
| `Radio` / `RadioGroup` | 互斥单选，RadioGroup 受控 | [radio.md](references/radio.md) |
| `Rate` | 评分，value + onChange 提交 | [rate.md](references/rate.md) |
| `SearchBar` | 搜索输入，onSearch 提交、onChange 只更新输入态 | [search-bar.md](references/search-bar.md) |
| `Selector` | 标签式多选/单选（偏好、筛选项），options 为 { label, value }[]，multiple 控制多选 | [selector.md](references/selector.md) |
| `Slider` | 连续数值区间，显式设最小/最大值与步长 | [slider.md](references/slider.md) |
| `Stepper` | 数量增减，必须设上下限 | [stepper.md](references/stepper.md) |
| `Switch` | 即时生效开关，checked + onChange，请求失败回滚 | [switch.md](references/switch.md) |
| `Textarea` | 多行输入，设 maxLength 与字数提示，长文本用 autoHeight | [textarea.md](references/textarea.md) |

## 布局

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Card` | 信息分组卡片，title + 自定义内容区 | [card.md](references/card.md) |
| `Collapse` | 折叠面板（筛选、FAQ），受控展开项 | [collapse.md](references/collapse.md) |
| `Filter` | 多条件筛选条（价格、排序），条件项声明式配置 | [filter.md](references/filter.md) |
| `Grid` | 九宫格入口，columns 固定列数，子项统一高度 | [grid.md](references/grid.md) |
| `List` | 列表容器，行用 ListItem，title/brief/thumb/arrow 组合表达信息层级 | [list.md](references/list.md) |
| `Result` | 流程结果页（提交成功/失败），type + 标题 + 说明 + 操作按钮 | [result.md](references/result.md) |
| `Steps` | 流程进度，步骤数据声明式传入，只显示当前与相邻步 | [steps.md](references/steps.md) |
| `TabBar` | App 级底部导航，项数 3~5 | [tab-bar.md](references/tab-bar.md) |
| `Tabs` | 页内分栏，activeKey 受控 + onChange | [tabs.md](references/tabs.md) |

## 样式覆盖

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `custom-class` / `className` | 组件属性传业务类名，样式写在页面/组件自己的样式文件里 | [custom-class.md](references/custom-class.md) |
| `styleIsolation` | 页面/组件 json 设 'apply-shared'，让外部类名能作用到组件内部节点 | [style-isolation.md](references/style-isolation.md) |
| `style` | 简单主题（主色、圆角）用组件 style 或版本支持的 CSS 变量 | [style.md](references/style.md) |

## Form 实例方法与校验

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `表单实例引用` | 用组件 ref 取 Form 实例（this.formRef / this.$refs），实例方法都从它调用 | [form-1.md](references/form-1.md) |
| `reset()` | 实例重置方法，清空字段与校验状态（关闭弹层、切换 tab 时） | [form-reset.md](references/form-reset.md) |
| `submit()` | 实例提交方法，返回 Promise，校验通过得到表单值、失败抛错 | [form-submit.md](references/form-submit.md) |
| `具体实例方法` | 实例方法清单（submit/reset/取值/设值/规则）随版本略有差异，以安装版本文档为准 | [item.md](references/item.md) |
| `校验结果处理` | submit 抛错后定位首个错误字段，配合 FormItem 的 help/validateStatus 展示 | [on-finish.md](references/on-finish.md) |
| `rules` | 声明式校验：[{ required: true, message: '请输入姓名' }]，规则 key 与字段 name 对应 | [rules.md](references/rules.md) |

## 性能与分包

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `分包` | 低频页面拆到分包，antd-mini 组件随页面所属分包引入 | [item-1.md](references/item-1.md) |
| `图片资源` | 列表图用小尺寸 + 懒加载，图标用组件内置图标 | [item-2.md](references/item-2.md) |
| `recycle-view` | 超过 100 条分页加载，或使用回收列表组件 | [recycle-view.md](references/recycle-view.md) |
| `setData` | 只更新变化项：this.setData({ 'list[3].status': 'paid' }) | [set-data.md](references/set-data.md) |

## 引入方式

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `JS 按路径导入` | 只用于工具与混入，如 import { createForm } from 'antd-mini/es/Form/form'；组件本身靠 usingComponents | [js.md](references/js.md) |
| `npm 构建` | 支付宝 IDE「npm 构建」、微信「工具 → 构建 npm」，构建后 miniprogram_npm 才会生成 | [npm.md](references/npm.md) |
| `usingComponents` | 页面级声明："ant-button": "antd-mini/es/Button/index"，自定义标签名统一加前缀便于全局搜索 | [using-components.md](references/using-components.md) |
