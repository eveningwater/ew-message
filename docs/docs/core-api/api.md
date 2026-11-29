---
sidebar_position: 1
---

# 参数接口

这里主要介绍函数的参数类型。

## 字符串参数

默认参数可以是一个字符串，用作消息提示框的内容，如:

```ts
const msg = ewMessage("这是一个默认的消息提示框");
```

## 配置对象

配置对象按用途分为基础配置、动画、布局与层级、交互与生命周期、主题五组。

### 基础配置

#### 1. content

消息内容，支持字符串或 DOM 节点，默认是空字符串。默认按纯文本渲染，不会解析 HTML；如果需要渲染 HTML，请配合 `html: true`。开发环境下传入非法类型会在控制台给出警告。

```ts
const msg = ewMessage({ content: "这是一个默认的消息提示框" });
const node = document.createElement("strong");
node.textContent = "节点内容";
const msg2 = ewMessage({ content: node });
```

#### 2. center

表示是否让消息提示框的内容居中，默认是 `false`。

```ts
const msg = ewMessage({ content: "这是一个默认的消息提示框", center: true });
```

#### 3. type

消息类型，支持 `"info"`、`"success"`、`"warning"`、`"error"`、`"loading"`，默认是 `"info"`。传入未知类型时会回退为 `"info"`，并在开发环境下给出警告。

```ts
const msg = ewMessage({
  content: "这是一个成功的消息提示框",
  type: "success",
});
```

也可以使用快捷方法：

```ts
ewMessage.success("操作成功");
ewMessage.loading({ content: "加载中", duration: 0 });
```

#### 4. duration

自动关闭时间，单位毫秒，默认是 `2000`。`duration: 0` 表示消息常驻，不会自动关闭，也不会再强制显示关闭按钮。

```ts
const msg = ewMessage({
  content: "这是一个默认的消息提示框",
  duration: 3000,
});
```

> 0.1.9 起移除了 10 秒的硬性上限，改为可选 `maxDuration` 控制。

#### 5. showClose

是否显示关闭按钮，默认是 `true`。

```ts
const msg = ewMessage({
  content: "这是一个默认的消息提示框",
  showClose: false,
});
```

#### 6. showTypeIcon

是否显示类型图标，会根据 `type` 匹配对应图标，默认是 `true`。

```ts
const msg = ewMessage({
  content: "这是一个默认的消息提示框",
  showTypeIcon: true,
});
```

#### 7. typeIcon

自定义类型图标，需要 `showTypeIcon` 为 `true`。传入的是 HTML 字符串，可以是一个 `img`、`svg` 或任意元素。建议复用默认类名 `${prefix}message-icon` 与 `${prefix}message-${type}-icon` 以获得默认尺寸与颜色。

```ts
const msg = ewMessage({
  content: "这是一个默认的消息提示框",
  showTypeIcon: true,
  typeIcon:
    '<svg class="ew-message-icon ew-message-info-icon" viewBox="0 0 1024 1024" aria-hidden="true"><path d="..." fill="currentColor"></path></svg>',
});
```

#### 8. closeIcon

自定义关闭按钮图标，需要 `showClose` 为 `true`。传入的是 HTML 字符串，建议复用 `${prefix}message-close-icon` 类名。

```ts
const msg = ewMessage({
  content: "这是一个默认的消息提示框",
  closeIcon:
    '<svg class="ew-message-close-icon" viewBox="0 0 1024 1024" aria-hidden="true"><path d="..." fill="currentColor"></path></svg>',
});
```

#### 9. container

消息挂载容器，可以是选择器字符串或 DOM 元素，默认是 `document.body`。容器在构造消息时才会解析，因此 SSR 环境可以安全导入模块；找不到选择器对应的元素时会在开发环境下告警并回退到 `document.body`。

```ts
const msg = ewMessage({
  content: "这是一个默认的消息提示框",
  container: "#test",
});
```

#### 10. html

是否将 `content` 作为 HTML 解析，默认是 `false`。

```ts
const msg = ewMessage({
  content: "<strong>加粗内容</strong>",
  html: true,
});
```

> 注意：只有 `content` 受该选项影响，`typeIcon` 与 `closeIcon` 始终按 HTML 字符串处理。

### 动画

#### 11. startClassName

消息出现时的动画类名数组，默认是空数组。内置动画名为 `fadeIn` 与 `scaleDown`，传入内置名称时会自动拼接 `prefix`；也可以传入外部动画类名（如 animate.css）。动画结束后会自动移除这些类名，如果宿主样式覆盖或移除了动画，最多等待 350ms 后自动清理。

```ts
const msg = ewMessage({
  content: "这是一个默认的消息提示框",
  startClassName: ["fadeIn"],
});
```

#### 12. removeClassName

消息移除时的动画类名数组，默认是空数组。内置动画名为 `fadeOut` 与 `scaleUp`，规则同 `startClassName`。

```ts
const msg = ewMessage({
  content: "这是一个默认的消息提示框",
  removeClassName: ["fadeOut"],
});
```

### 布局与层级

#### 13. position

消息出现的位置，默认是 `"top"`，支持以下值：

| 值 | 说明 |
| --- | --- |
| `top` | 顶部居中 |
| `top-left` | 左上 |
| `top-right` | 右上 |
| `bottom` | 底部居中 |
| `bottom-left` | 左下 |
| `bottom-right` | 右下 |

```ts
const msg = ewMessage({
  content: "右上角消息",
  position: "top-right",
});
```

#### 14. offset

距离视口边缘的偏移量，默认是 `25`，支持数字或 CSS 长度字符串（`px`、`%`、`rem`、`em`、`vh`、`vw` 等）。同容器内多条消息会以该值作为基准自动累加偏移，不会重叠。

```ts
const msg = ewMessage({
  content: "距离顶部 40px",
  offset: 40,
});
const msg2 = ewMessage({
  content: "距离顶部 10%",
  offset: "10%",
});
```

`top` 是 0.1.1 引入的兼容字段，等价于 `offset`，同时传入时以 `offset` 为准。

#### 15. gap

相邻消息之间的间距，单位 px，默认是 `10`。

```ts
ewMessage({ content: "消息一", gap: 16 });
```

#### 16. maxCount

同一容器内最多保留的消息数量，默认是 `0`，表示不限制。超出时会自动销毁最早的消息。

```ts
ewMessage({ content: "消息一", maxCount: 3 });
```

#### 17. zIndex

消息层级，默认是 `1000`，最终写入 `--ew-message-z-index` 变量。

```ts
ewMessage({ content: "高层级消息", zIndex: 3000 });
```

### 交互与生命周期

#### 18. clickToClose

是否点击消息本身关闭，默认是 `false`。关闭按钮的点击不会重复触发。

```ts
ewMessage({ content: "点击关闭", clickToClose: true });
```

#### 19. pauseOnHover

鼠标悬停时是否暂停自动关闭倒计时，默认是 `false`。移出后按剩余时间继续计时。

```ts
ewMessage({ content: "悬停暂停", duration: 3000, pauseOnHover: true });
```

#### 20. maxDuration

自动关闭的最大时长，单位毫秒，默认是 `0`，表示不限制。设置后 `duration` 会被限制在该值以内。

```ts
ewMessage({ content: "最长 5 秒", duration: 10000, maxDuration: 5000 });
```

#### 21. onShow

消息显示后触发，回调参数为 `{ type, content }`。

```ts
ewMessage({
  content: "显示后回调",
  onShow: ({ type }) => console.log(type),
});
```

#### 22. onClose

消息关闭后触发，回调参数为 `{ type, content, reason }`，`reason` 可能是：

| reason | 说明 |
| --- | --- |
| `timeout` | 计时结束自动关闭 |
| `manual` | 关闭按钮、键盘、点击或手动调用 `close` |
| `destroy` | 调用 `destroy()` 销毁 |
| `maxCount` | 因 `maxCount` 被淘汰 |

```ts
ewMessage({
  content: "关闭后回调",
  onClose: ({ reason }) => console.log(reason),
});
```

> 同一条消息的 `onClose` 只会触发一次。

### 主题

#### 23. prefix

类名、图标、动画与 CSS 变量前缀，默认是 `"ew-"`。传入不以 `-` 结尾的值时会自动补全。

```ts
ewMessage({ content: "自定义前缀", prefix: "abc-" });
```

> 运行时只切换类名；如需完整样式，请同步用 `$prefix` 重新编译 SCSS。

## 样式变量

样式通过 CSS 变量驱动，覆盖变量即可换肤：

```css
:root {
  --ew-message-min-width: 320px;
  --ew-message-radius: 8px;
  --ew-message-z-index: 2000;
  --ew-message-bg: #fff;
  --ew-message-border-color: #e5e6eb;
  --ew-message-color: #1d2129;
}
```

| 变量 | 默认值 |
| --- | --- |
| `--ew-message-min-width` | `300px` |
| `--ew-message-padding` | `10px 15px` |
| `--ew-message-radius` | `4px` |
| `--ew-message-font-size` | `14px` |
| `--ew-message-z-index` | `1000` |
| `--ew-message-offset` | `25px` |
| `--ew-message-horizontal-offset` | `25px` |
| `--ew-message-icon-size` | `1em` |
| `--ew-message-bg` | `#B3E5FC` |
| `--ew-message-border-color` | `#81D4FA` |
| `--ew-message-color` | `#039BE5` |

`success`、`warning`、`error`、`loading` 会覆盖背景、边框和文字颜色变量。

## 无障碍

- 普通消息使用 `role="status"` 与 `aria-live="polite"`，`error` 使用 `role="alert"` 与 `aria-live="assertive"`
- 关闭按钮带 `role="button"`、`tabindex="0"` 与 `aria-label`
- 支持 Enter / Space 键关闭
- 图标带 `aria-hidden="true"`

## SSR

模块本身不访问 `document`，可以在 Node / SSR 环境安全导入。只有在真正创建消息时才会解析容器；如果当前环境没有 `document`，会抛出明确错误：

```ts
import ewMessage from "ew-message";
// 以下调用在 Node 环境中会抛出 "document is not available" 错误
ewMessage("hello");
```

## 根导出

```ts
import ewMessage, {
  Message,
  ewMessageEnumType,
  type ewMessageOption,
  type ewMessageResolvedOption,
  type ewMessageInfo,
  type ewMessageCloseInfo,
  type ewMessageCloseReason,
  type ewMessageContent,
  type ewMessagePosition,
  type ewMessageType
} from "ew-message";
```

同时提供 `ewMessage.clearAll(container?)` 与 `Message.clearAll(container?)`。
