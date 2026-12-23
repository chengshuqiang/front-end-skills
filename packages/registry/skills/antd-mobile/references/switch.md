---
skill: antd-mobile
title: Switch
category: 数据录入
names: [Switch]
summary: 即时生效的开关，onChange 内提交并在失败时回滚状态
---

# `Switch`

> 返回目录：[index.md](../index.md)

## 用途
表达「开 / 关」两种状态且切换立即生效的设置项，例如消息通知、免打扰、指纹登录。它与 `Checkbox` 的语义差异在于：`Switch` 暗示改动马上生效，`Checkbox` 通常配合「保存」按钮批量提交。因此在 `onChange` 里就要发请求，并在失败时把状态回滚。

## 何时使用 / 何时不用
- 用：设置页里立即生效的开关项。
- 用：需要展示加载态（请求中不可再切换）的设置。
- 不用：需要点「保存」才生效的表单字段，改用 `Radio` / `Checkbox`。
- 不用：多选中的某一项（可同时选多项），改用 `Checkbox`。
- 不用：在两个具体选项之间选择（如「浅色 / 深色」），改用 `Selector` 或 `Radio`。

## 关键 API
| 属性 / 事件 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `checked` / `defaultChecked` | 开关状态 | 需要回滚时必须用受控 `checked` |
| `onChange` | 切换回调，参数为布尔 | 在这里提交请求并处理回滚 |
| `disabled` | 禁用 | 无权限项禁用并说明原因 |
| `loading` | 加载态 | 请求中开启，防止连点 |
| `beforeChange` | 切换前拦截 | 返回 Promise 可在确认后放行（以安装版本为准） |

## 使用规范
1. 入口引入 `antd-mobile/es/global`，否则开关的滑块动画与轨道色变量不生效，可能显示成纯色块。
2. 必须用受控 `checked`：非受控状态下请求失败无法回滚，用户会看到「开关是开的但服务端是关的」。
3. `onChange` 里先乐观更新 UI，再发请求，失败时回滚并 `Toast` 说明原因。
4. 请求期间开启 `loading`（或 `disabled`），避免用户连续切换产生竞态，最终状态与最后一次请求不一致。
5. 需要二次确认的开关（关闭后影响较大）用 `Dialog.confirm` 包一层，确认后再发请求。
6. 开关行内文案不要与 `List.Item` 的标题重复，标题写清功能，开关自身不需要再描述。
7. 首屏加载时要处理「未知状态」：接口未返回前不要让开关显示为关闭，可用 `disabled` 占位。

## 反例
```tsx
// 错误：非受控开关，请求失败后无法回滚；无 loading，连点产生竞态
<Switch defaultChecked onChange={(v) => api.toggle(v)} />
```

## 示例
```tsx
import { List, Switch, Toast } from 'antd-mobile';
import { useEffect, useState } from 'react';

export function NotifySetting() {
  const [enabled, setEnabled] = useState<boolean | null>(null); // null 表示未知，尚未加载
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getNotifySetting().then((res) => setEnabled(res.enabled));
  }, []);

  async function toggle(next: boolean) {
    const prev = enabled;
    setEnabled(next);          // 乐观更新
    setSaving(true);
    try {
      await api.setNotifySetting({ enabled: next });
    } catch {
      setEnabled(prev);        // 失败回滚，避免展现与服务端不一致
      Toast.show({ content: '设置失败，请重试', duration: 2000 });
    } finally {
      setSaving(false);
    }
  }

  return (
    <List header="通知设置">
      <List.Item
        description="关闭后将不再收到活动提醒"
        extra={
          <Switch
            checked={!!enabled}          // 必须受控才能回滚
            loading={saving}             // 请求中禁止连点
            disabled={enabled === null}  // 未加载完先禁用，避免误点
            onChange={toggle}
          />
        }
      >
        接收推送通知
      </List.Item>
    </List>
  );
}
```
