---
skill: antd-mobile
title: CascadePicker
category: 数据录入
names: [CascadePicker]
summary: 树形级联选择，选上级后自动加载下级并清空脏值
---

# `CascadePicker`

> 返回目录：[index.md](../index.md)

## 用途
处理存在父子依赖的多级数据选择：省 / 市 / 区、行业 / 子行业、类目 / 子类目。上级变化时下级列会重新渲染，用户必须逐级选择才能完成。它解决了 `Picker` 多列之间互不联动的问题，是地址类字段的标准控件。

## 何时使用 / 何时不用
- 用：省市区三级地址选择（最典型场景）。
- 用：类目 → 子类目这类严格上下级关系的选择。
- 用：数据量大、按需加载下级的场景（选中省再请求市列表）。
- 不用：列之间彼此独立（小时 / 分钟），改用 `Picker`。
- 不用：层级只有一级，改用 `Picker` 或 `Selector`。
- 不用：层级超过 3 层（如组织架构 5 层），滚轮操作成本过高，改用「逐级跳页选择」。
- 不用：需要多选多个类目，改用 `Selector` + `multiple` 或树形复选组件。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `visible` | 是否显示 | 受控，与入口点击联动 |
| `options` | 树形数据，节点含 `label` / `value` / `children` | 字段名以安装版本为准，常见为上述三项 |
| `value` | 选中的值数组（逐级） | 与 `options` 层级一一对应 |
| `onConfirm` | 确认回调，参数为逐级值数组 | 回填时要还原成完整文案链 |
| `onClose` | 关闭回调 | 必须绑定 |
| `title` | 弹层标题 | 如「选择所在地区」 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则滚轮列宽与联动动画失效，可能出现列错位。
2. 上级变更时必须清空下级已选值，否则会留下「省已改、市还是旧值」的脏数据，提交后地址不匹配。
3. 异步加载下级时，切换上级后要立即清空下级列并展示 loading，不要让用户看到上一个省的市列表。
4. `value` 必须与 `options` 的层级一一对应，长度不一致会导致回显错位（如只给两级却有三列）。
5. 确认后要同时保存 `value` 数组与展示文案链（`省/市/区`），只存 value 时列表页要额外请求才能显示文案。
6. 行政区划数据变更频繁，选择结果要带上数据版本或完整名称，避免后端按 value 解析失败。
7. 弹层在 `body` 下渲染，主题取根节点 `ConfigProvider`；在局部改主题无效。

## 反例
```tsx
// 错误：换省后没有清空市级值，提交的地址省市不匹配
<CascadePicker
  visible={open}
  options={regions}
  value={[province, city]}
  onConfirm={(v) => { setProvince(v[0]); setCity(v[1]); }}
/>
```

## 示例
```tsx
import { CascadePicker, List } from 'antd-mobile';
import { useState } from 'react';

interface RegionNode { label: string; value: string; children?: RegionNode[] }

export function RegionField({ regions }: { regions: RegionNode[] }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  const text = picked
    .map((v) => regions.find((r) => r.value === v)?.label)
    .filter(Boolean)
    .join('/');

  return (
    <>
      <List>
        <List.Item arrow extra={text || '请选择'} onClick={() => setOpen(true)}>
          所在地区
        </List.Item>
      </List>

      <CascadePicker
        visible={open}
        options={regions}
        value={picked}
        onClose={() => setOpen(false)}
        onConfirm={(val) => {
          setPicked(val as string[]);   // 整组替换，不保留旧下级值
          setOpen(false);
        }}
      />
    </>
  );
}
```
