---
skill: ant-design-x
title: Welcome
category: 对话容器与消息
names: [Welcome]
summary: 会话为空时的引导页，说明能力边界并附带示例提问入口
---

# `Welcome`

> Ant Design X（ant-design-x）· 分类：对话容器与消息
> 返回目录：[index.md](../index.md)

## 用途
会话还没有任何消息时的首屏引导：讲清这个助手能做什么、边界在哪，并给出一个可以直接点击的起点。
它替代空白页，让用户知道第一句该怎么问，本身不参与任何请求逻辑。

## 何时使用 / 何时不用
- 用：新建会话、`messages.length === 0` 时展示能力说明。
- 用：产品有多个助手角色，需要一句话区分职责。
- 用：`extra` 中放 `Prompts` 提供示例提问。
- 不用：已有消息时不要保留 `Welcome`，会挤压消息区并造成双入口。
- 不用：不要拿它当加载占位或骨架屏，加载态用骨架组件。
- 不用：需要逐字动画或视频引导时，自研引导区更合适。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `icon` | 图标节点，如 `<RobotOutlined />` | 不要用大尺寸营销图撑满首屏 |
| `title` | 主标题，通常为助手名称 | 与产品命名保持一致 |
| `description` | 能力描述，1~2 句 | 只写真实能力，避免夸大 |
| `extra` | 附加区，通常放 `Prompts` | 其中的点击仍要走 `onRequest` |
| `variant` | 视觉变体（如 `'filled'`），以安装版本为准 | 深色主题下需与 token 一起校验 |

## 使用规范
1. 必须在 `XProvider` 子树内渲染，标题与描述的字号、间距来自 `theme.token`。
2. 渲染条件只写 `messages.length === 0`，不要用布尔开关手工控制，否则切换会话会残留。
3. `extra` 里的 `Prompts` 点击要调用 `useXChat` 的 `onRequest`，让提问真实进入消息流。
4. `description` 要与后端真实能力、模型限制对齐，并注明不支持的能力（如「不回答人事政策」）。
5. 请求进行中（`isRequesting`）不要回退到 `Welcome`，否则消息区与输入区同时出现引导。
6. 多会话切换时重新判断空态：用 `key={activeKey}` 重建会话组件，确保每个会话独立判断。
7. 引导页不要触发任何请求或埋点重试，只做展示，避免首屏发无意义调用。
8. 首屏不引入重型图表库（如 Mermaid）作为装饰，避免拖慢第一屏。

## 反例
```tsx
// 错误：用 loading 开关代替空态判断，生成中又冒出引导页
{!isRequesting && <Welcome title="前端助手" description="什么都能答" />}
```

## 示例
```tsx
import { Prompts, Welcome } from '@ant-design/x';
import { RobotOutlined } from '@ant-design/icons';

const presets = [
  { key: '1', label: '表格如何做服务端分页？', description: '含分页参数与排序' },
  { key: '2', label: '如何接入 XProvider 主题？', description: '只改 token 的做法' },
];

export function EmptyState({
  hasMessages,
  onAsk,
}: {
  hasMessages: boolean;
  onAsk: (text: string) => void;
}) {
  if (hasMessages) return null;          // 只在会话为空时展示

  return (
    <Welcome
      icon={<RobotOutlined />}
      title="前端助手"
      description="基于团队组件库规范回答问题，不处理业务数据查询。"
      extra={<Prompts items={presets} wrap onItemClick={({ data }) => onAsk(String(data.label))} />}
    />
  );
}
```
