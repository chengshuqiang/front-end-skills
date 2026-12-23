---
skill: antd-mobile
title: Picker
category: 数据录入
names: [Picker]
summary: 底部滚轮选择器，columns 提供数据并与 visible 受控配合回填
---

# `Picker`

> 返回目录：[index.md](../index.md)

## 用途
从底部弹出的滚轮选择器，用滚动方式在有限选项里选值。适合选项较多但语义单一的字段：城市、时段、时长、数量档位。支持单列与多列（多列之间不联动）。它的交互成本比下拉选择低，且不依赖键盘，是移动端替代 `select` 的标准方案。

## 何时使用 / 何时不用
- 用：选项 5~50 个的字段选择（城市、行业、时段）。
- 用：多列并列选择（如「小时 + 分钟」），列之间无联动关系。
- 用：需要「确认后才生效」的字段，用户可先滚动预览。
- 不用：省市区这类列之间有依赖关系的数据，改用 `CascadePicker`。
- 不用：选项超过 50 个或需要搜索，改用带搜索的列表弹层（`Popup` + `SearchBar`）。
- 不用：选项少于 4 个，改用 `Selector` 或 `Radio`，一次点选更快。
- 不用：选择日期，改用 `DatePicker`（有专门的时间精度与范围限制）。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `visible` | 是否显示 | 受控，必须有开关状态 |
| `columns` | 列数据，元素为 `{ label, value, disabled? }` | 多列传二维数组；单列传一维数组 |
| `value` | 当前选中值数组 | 每列一个值；受控配 `onConfirm` |
| `onConfirm` | 确认回调，参数为选中值数组 | 在这里回填表单，不要每滚动一次就回填 |
| `onClose` | 关闭回调 | 必须绑定，否则遮罩点击无法关闭 |
| `title` | 弹层标题 | 写清选择内容，如「选择城市」 |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则滚轮的吸附效果、选中高亮与遮罩动画全部失效。
2. `columns` 的每一项必须是 `{ label, value }` 结构，直接把字符串数组传进去在部分版本不识别，需先映射。
3. 弹层要能关闭：`onClose` 必须绑定，且遮罩点击与「取消」按钮都要生效，否则用户被卡在弹层里。
4. 列数不要超过 3 列，移动端逐列滚动操作成本高；3 列以上考虑拆成两个字段。
5. 选中值回填后要在界面上回显文案（`label`），不要回显 `value`，用户看不懂编码。
6. 数据是异步加载时，先渲染空 `columns` 会闪一下，建议数据到位后再打开弹层，并在打开前给 loading。
7. 键盘遮挡与 `Picker` 无关，但同屏若有输入框，注意先失焦再打开选择器，否则键盘与弹层抢空间。
8. `Picker` 渲染在 `body` 下，主题变量取根节点配置；在局部 `ConfigProvider` 里改主题对它无效。

## 反例
```tsx
// 错误：没有 onClose 关不掉；columns 直接传字符串数组且回显 value
<Picker visible columns={['北京', '上海']} onConfirm={(v) => setCity(String(v))} />
```

## 示例
```tsx
import { List, Picker } from 'antd-mobile';
import { useState } from 'react';

const CITY_COLUMNS = [
  [
    { label: '北京', value: 'beijing' },
    { label: '上海', value: 'shanghai' },
    { label: '广州', value: 'guangzhou' },
  ],
];

export function CityField() {
  const [open, setOpen] = useState(false);
  const [city, setCity] = useState<{ label: string; value: string } | null>(null);

  return (
    <>
      <List>
        <List.Item arrow extra={city?.label ?? '请选择'} onClick={() => setOpen(true)}>
          所在城市
        </List.Item>
      </List>

      <Picker
        visible={open}
        title="选择城市"
        columns={CITY_COLUMNS}
        defaultValue={city ? [city.value] : []}
        onClose={() => setOpen(false)}          // 必须绑定，否则关不掉
        onConfirm={(val) => {
          const value = String(val[0]);
          const hit = CITY_COLUMNS[0].find((c) => c.value === value);
          setCity(hit ?? null);                 // 回填 label 而不是 value
          setOpen(false);
        }}
      />
    </>
  );
}
```
