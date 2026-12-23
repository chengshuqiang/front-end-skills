---
name: ant-design-react
title: Ant Design React
package: antd
version: 5.x
description: Ant Design（React）开发规范与用法：6 大类组件的选用与写法、Form.useForm/useWatch/Item.useStatus、theme.useToken、App.useApp、message/notification/Modal 的 hook 版本、Grid.useBreakpoint、Table.useTable、@ant-design/icons、v5 主题 token 与按需加载。当项目依赖 antd、出现 antd 组件，或需要 React 企业级组件库 API 细节、主题定制与正确用法时使用。
tags: [react, ui, admin, form, components]
docs: https://ant.design/components/overview-cn
---


# Ant Design (React) 开发规范

## 适用场景
- 项目依赖 `antd`（v5），页面里出现 `ant-*` class 或 `Button/Table/Form/Modal` 等组件。
- 需要在同类组件间做选型：`Modal` vs `Drawer`、`Select` vs `AutoComplete`、`Tooltip` vs `Popover`。
- 需要确认某组件的关键 props、hooks 返回值与调用顺序（反馈、表单、表格）。
- 排查 antd 特有问题：主题不生效、`message` 告警、分页与数据不同步、表单初值失效。
- 不要在同一个 UI 职责上再混用其他组件库。

## 使用流程

1. 先确认项目安装的包与主版本（查 `package.json` 与 lock 文件），不同大版本的 API 不通用。
2. 在本 skill 的 [index.md](index.md) 按业务意图锁定条目，再打开对应的 `references/<file>.md`，不要一次性读全部。
3. 按该条目的"关键 API / 使用规范"写代码；属性名、事件名、导出名以安装版本的官方文档为准，不凭记忆补参数。
4. 完成后逐条对照本文件"自检清单"，并跑项目自身的类型检查、Lint 与构建。

## 通用规范
1. **引入**：一律具名导入 `import { Button, Table } from 'antd'`；v5 依赖 ES Module 自动 tree shaking，不要再配 `babel-plugin-import`。根组件引一次 `antd/dist/reset.css`。
2. **类型**：类型从库内取，如 `FormInstance`、`TableProps`、`MenuProps['items']`、`ColumnsType`（`antd/es/table`）；禁止 `as any` 绕过 props 类型。
3. **状态**：受控组件（`value/onChange`、`open/onOpenChange`、`current/pageSize`）必须由外部状态驱动；组件内部 state 只用于纯展示态。
4. **异步与竞态**：请求带 `AbortController` 或 `cancelled` 标记，`finally` 复位 `loading`；弹窗关闭后到达的响应要丢弃，不写入已卸载组件的 state。
5. **反馈**：统一从 `App.useApp()` 取 `message/notification/modal`；只有库内无 `App` 上下文时才退回 `xxx.useXxx()` + `contextHolder`。
6. **表单**：校验结果只从 `onFinish/onFinishFailed` 取，`Form.Item` 的 `name` 与提交字段同名；静态初始值用 `initialValues`，异步数据在接口返回后 `setFieldsValue` 或等数据就绪再挂载表单，不要先用空值挂载再补写。
7. **性能**：`columns`、`items`、`options`、`treeData` 用 `useMemo` 稳定引用；超过 100 行的表格上服务端分页或 `virtual`。
8. **主题**：只通过 `ConfigProvider` 的 `theme.token/components` 与 `theme.useToken()` 定制；禁止覆盖 `.ant-*` 内部类和 `!important`。
9. **SSR**：服务端渲染时用 `@ant-design/cssinjs` 的 `createCache` + `StyleProvider` 抽取样式，渲染期不得读 `window`/`document`。
10. **可访问性**：纯图标按钮加 `aria-label`，弹窗必带 `title`，表单控件必有 `label` 或 `aria-label`。

## 组件 / API 目录

共 80 个条目，已拆分为 `references/` 下的单文件：**先读 [index.md](index.md) 选型，再按需打开对应文件**，不要一次性读取全部。

| 分类 | 条目数 |
| --- | --- |
| 通用与布局 | 15 |
| 导航 | 7 |
| 数据录入 | 19 |
| 数据展示 | 20 |
| 反馈 | 10 |
| hooks / 实例 API / 图标 | 9 |

完整清单与文件映射见 [index.md](index.md)。

## 代码模板

```tsx
// 模板 1：应用入口——主题、国际化、App 上下文一次配好
import { App, ConfigProvider, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';

export function Root({ dark }: { dark: boolean }) {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{ algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm, token: { colorPrimary: '#1677ff', borderRadius: 6 } }}
    >
      {/* App 提供 message/notification/modal 上下文，必须只包一层 */}
      <App>
        <OrderPage />
      </App>
    </ConfigProvider>
  );
}
```

```tsx
// 模板 2：列表页——Form.useForm + Form.useWatch + Table 受控分页 + App.useApp 反馈
import { App, Button, Form, Input, Space, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useMemo, useState } from 'react';

interface Order { id: string; amount: number }

export function OrderPage() {
  const { message, modal } = App.useApp();               // 反馈一律走上下文
  const [form] = Form.useForm<{ keyword: string }>();
  const keyword = Form.useWatch('keyword', form);        // 监听字段，替代手写 useEffect
  const [rows, setRows] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);        // 删除/保存后强制重查，页码不变也能刷新

  useEffect(() => {
    let cancelled = false;                               // 竞态 + 卸载保护
    setLoading(true);
    api.listOrders({ page, pageSize, keyword })
      .then((data) => { if (cancelled) return; setRows(data.items); setTotal(data.total); })
      .catch((e: Error) => message.error(e.message))
      .finally(() => { if (!cancelled) setLoading(false); }); // 必须 finally 复位
    return () => { cancelled = true; };
  }, [page, pageSize, keyword, message, refreshKey]);

  const columns = useMemo<ColumnsType<Order>>(() => [
    { title: '订单号', dataIndex: 'id' },
    { title: '金额', dataIndex: 'amount', align: 'right', render: (v: number) => `¥${v.toFixed(2)}` },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button type="link" onClick={() => message.info(record.id)}>查看</Button>
          {/* 行内确认用上下文 modal.confirm，不要手写 Modal */}
          <Button
            type="link"
            danger
            onClick={() => modal.confirm({
              title: `删除订单 ${record.id}？`,
              onOk: () => api.remove(record.id).then(() => setRefreshKey((value) => value + 1)),
            })}
          >删除</Button>
        </Space>
      ),
    },
  ], [message, modal]);

  return (
    <>
      <Form form={form} layout="inline" onFinish={() => setPage(1)}>
        <Form.Item name="keyword" label="关键字"><Input allowClear placeholder="订单号" /></Form.Item>
        <Form.Item><Button type="primary" htmlType="submit">查询</Button></Form.Item>
      </Form>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={rows}
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          // 改页大小时回到第 1 页，避免页码越界
          onChange: (nextPage, nextSize) => {
            setPage(nextSize === pageSize ? nextPage : 1);
            setPageSize(nextSize);
          },
        }}
      />
    </>
  );
}
```

## 常见错误对照
| 现象 | 根因 | 正确做法 |
| --- | --- | --- |
| 控制台告警 `Static function can not consume context` | 直接调用 `message.success` 等静态方法 | 根节点加 `<App>`，业务里用 `App.useApp()` 拿 `message` |
| 弹窗/提示没有主题色 | 弹出层挂在 body，未继承 `ConfigProvider` | 用 `App`/`useXxx` 的 `contextHolder` 渲染在主题树内 |
| 表格勾选错行、key 告警 | 未指定或重复 `rowKey` | `rowKey` 用唯一且稳定的业务 id，不用数组下标 |
| 表单初值不显示 | 挂载后才 `setFieldsValue`，或字段未注册 | 静态初值用 `initialValues`；异步数据等接口返回后再 `setFieldsValue`，或数据就绪后再挂载表单 |
| 分页点了不请求 | 只改 `current` state，未触发请求 | `onChange` 内统一更新状态并由 `useEffect` 依赖发请求 |
| 改主题无效 | 用全局 CSS 覆盖 `.ant-*` 且权重更高 | 只改 `theme.token/components`，删掉 `!important` 覆盖 |
| 卸载组件后 setState 警告 | 异步回调直接写 state | 清理函数里置 `cancelled`/`abort`，回调先判空 |
| 大表格滚动卡顿 | 一次渲染上千行 + 未冻结列 | 服务端分页，或 `virtual` + `scroll.y`，`columns` 用 `useMemo` |
| 表单校验错误不显示 | 自定义控件没接收 `value/onChange` | 用 `Form.Item` 托管字段，自定义控件实现受控协议 |

## 自检清单
- [ ] 根节点是 `ConfigProvider` + `App`，且只有一层
- [ ] 反馈全部走 `App.useApp()`，代码里搜不到静态 `message.` 调用
- [ ] 表单校验走 `onFinish/onFinishFailed`，初值用 `initialValues`
- [ ] `Table` 有唯一 `rowKey`，分页/排序受控且会触发请求
- [ ] 所有异步请求有 `cancelled`/`abort` 保护，`loading` 在 `finally` 复位
- [ ] `columns`、`items`、`options` 等大对象已 `useMemo`
- [ ] 主题定制只走 token，未覆盖 `.ant-*` 内部类
- [ ] 纯图标按钮与弹窗都有 `aria-label` / `title`
