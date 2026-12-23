# Ant Design X 目录

> 选型索引：先在本文件确认「用哪个」，再打开 `references/<file>.md` 看该条目的完整规范。
> 本 skill 何时使用：@ant-design/x 开发规范与用法：Bubble/Bubble.List、Sender、Conversations、Prompts、Welcome、Attachments、ThoughtChain、Suggestion、Actions、FileCard、Folder、CodeHighlighter、Mermai

## 推理与工具

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Actions` | 消息级操作（复制、重新生成、反馈） | [actions.md](references/actions.md) |
| `CodeHighlighter` | 代码块高亮 | [code-highlighter.md](references/code-highlighter.md) |
| `Mermaid` | 渲染 Mermaid 图 | [mermaid.md](references/mermaid.md) |
| `Notification` | 会话内状态通知条（模型降级、配额不足） | [notification.md](references/notification.md) |
| `ThoughtChain` | 展示思考/工具调用步骤 | [thought-chain.md](references/thought-chain.md) |

## 输入与附件

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Attachments` | 附件区 | [attachments.md](references/attachments.md) |
| `FileCard` | 单个文件展示（上传结果、生成产物） | [file-card.md](references/file-card.md) |
| `Folder` | 目录树（知识库、附件目录） | [folder.md](references/folder.md) |
| `Sender.Header` | 输入区顶部配置条（模型选择、联网开关） | [sender-header.md](references/sender-header.md) |
| `Sender` | 唯一输入入口 | [sender.md](references/sender.md) |

## 对话容器与消息

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Bubble.List` | 消息流容器 | [bubble-list.md](references/bubble-list.md) |
| `Bubble` | 单条消息 | [bubble.md](references/bubble.md) |
| `Conversations` | 左侧会话列表 | [conversations.md](references/conversations.md) |
| `Prompts` | 空态或侧栏的预设提问 | [prompts.md](references/prompts.md) |
| `Suggestion` | 输入框附近的追问联想 | [suggestion.md](references/suggestion.md) |
| `Welcome` | 会话为空且尚未提问时的引导页 | [welcome.md](references/welcome.md) |

## 全局与 hooks

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `useXAgent({ request })` | 只管请求：request({ message }, { onUpdate, onSuccess, onError }) 里发请求，流式片段用 onUpdate(累计全量文本) 推… | [use-xagent-request.md](references/use-xagent-request.md) |
| `useXChat({ agent })` | 只管会话状态：返回 messages、onRequest、setMessages、isRequesting | [use-xchat-agent.md](references/use-xchat-agent.md) |
| `useXProvider` | 读取 XProvider 下发的主题与配置，供自定义包裹组件复用 | [use-xprovider.md](references/use-xprovider.md) |
| `XProvider` | 全应用最外层唯一实例 | [xprovider.md](references/xprovider.md) |
| `XRequest` | 内置 SSE/HTTP 请求工具，适合不想手写流解析的场景 | [xrequest.md](references/xrequest.md) |
