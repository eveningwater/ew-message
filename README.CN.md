[English](./README.md) | [简体中文](./README.CN.md)

# ew-message

[![NPM version](https://img.shields.io/npm/v/ew-message.svg?color=red)](https://www.npmjs.com/package/ew-message)
![npm](https://img.shields.io/npm/dw/ew-message)
![npm](https://img.shields.io/npm/dt/ew-message)
[![GitHub stars](https://img.shields.io/github/stars/eveningwater/ewMessage.svg?color=#42b983)](https://github.com/eveningwater/ew-message/stargazers)
[![GitHub stars](https://github.com/eveningwater/ewMessage/network/members)](https://github.com/eveningwater/ewMessage/network/members)

一个基于 typescript 而封装的消息提示框插件。

## 特性

- 支持 `info`、`success`、`warning`、`error`、`loading` 五种类型
- 支持自动关闭、手动关闭、点击关闭、悬停暂停、动画进出场
- 支持位置、偏移、间距、层级、同容器消息数量限制
- 内容默认按纯文本渲染，可通过 `html: true` 开启 HTML
- 全量 CSS 变量主题，支持自定义类名前缀
- 支持 SSR 环境安全导入
- 内置无障碍语义（`role` / `aria-live` / 键盘关闭）

## 安装与使用

### 安装

```bash
npm install ew-message
# 或者
yarn add ew-message
```

`ew-message` 依赖 `@ew-color-picker/utils`，它被声明为 peer 依赖，不会重复打包。npm 7+ / pnpm 8+ 会自动安装；如果你的包管理器不会自动处理 peer 依赖，请一并安装：

```bash
npm install ew-message @ew-color-picker/utils
```

### 引入

```js
import ewMessage from 'ew-message';
// 样式需要显式引入
import 'ew-message/style.css';
```

也支持 CDN（UMD 产物已内联 `@ew-color-picker/utils`，单个文件即可使用，兼容历史用法）：

```html
<link rel="stylesheet" href="https://www.unpkg.com/ew-message/dist/ew-message.min.css" />
<script src="https://www.unpkg.com/ew-message/dist/ew-message.min.js"></script>
```

如果页面里已经引入过 `@ew-color-picker/utils`，可以改用精简版 `ew-message.external.min.js`（约 14.9kB，不再重复打包），需先加载其 UMD 脚本（全局变量 `Utils`）：

```html
<script src="https://www.unpkg.com/@ew-color-picker/utils/dist/utils.min.js"></script>
<script src="https://www.unpkg.com/ew-message/dist/ew-message.external.min.js"></script>
```

### 基础用法

```js
const msg = ewMessage('默认消息提示框');
const msg2 = ewMessage({
  content: '默认消息提示框',
  type: 'success'
});
// 快捷方法
ewMessage.success('操作成功');
ewMessage.error({ content: '操作失败', position: 'top-right' });
```

## 配置项

```ts
interface ewMessageOption {
  content?: string | Node;
  center?: boolean;
  type?: 'info' | 'success' | 'warning' | 'error' | 'loading';
  duration?: number;
  showClose?: boolean;
  showTypeIcon?: boolean;
  typeIcon?: string;
  closeIcon?: string;
  container?: string | HTMLElement;
  removeClassName?: string[];
  startClassName?: string[];
  top?: number | string;
  html?: boolean;
  position?: 'top' | 'top-left' | 'top-right' | 'bottom' | 'bottom-left' | 'bottom-right';
  offset?: number | string;
  gap?: number;
  maxCount?: number;
  zIndex?: number;
  maxDuration?: number;
  clickToClose?: boolean;
  pauseOnHover?: boolean;
  prefix?: string;
  onShow?: (info: { type: string; content: string | Node }) => void;
  onClose?: (info: {
    type: string;
    content: string | Node;
    reason: 'timeout' | 'manual' | 'destroy' | 'maxCount';
  }) => void;
}
```

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `content` | `string \| Node` | `''` | 消息内容 |
| `center` | `boolean` | `false` | 内容是否居中 |
| `type` | `string` | `'info'` | 消息类型，未知值会回退为 `info` |
| `duration` | `number` | `2000` | 自动关闭时间，`0` 表示常驻 |
| `showClose` | `boolean` | `true` | 是否显示关闭按钮 |
| `showTypeIcon` | `boolean` | `true` | 是否显示类型图标 |
| `typeIcon` | `string` | - | 自定义类型图标（HTML 字符串） |
| `closeIcon` | `string` | - | 自定义关闭图标（HTML 字符串） |
| `container` | `string \| HTMLElement` | `document.body` | 挂载容器，构造时才获取 |
| `removeClassName` | `string[]` | `[]` | 移除动画类名，内置 `fadeOut`、`scaleUp` |
| `startClassName` | `string[]` | `[]` | 出现动画类名，内置 `fadeIn`、`scaleDown` |
| `top` | `number \| string` | `25` | 兼容字段，等价于 `offset` |
| `html` | `boolean` | `false` | 是否将 `content` 作为 HTML 解析 |
| `position` | `string` | `'top'` | 出现位置，支持 `top` / `bottom` 及左右变体 |
| `offset` | `number \| string` | `25` | 距离视口边缘的偏移量，支持 `px`、`%`、`rem` 等单位 |
| `gap` | `number` | `10` | 相邻消息之间的间距（px） |
| `maxCount` | `number` | `0` | 同容器最多保留的消息数量，`0` 为不限制 |
| `zIndex` | `number` | `1000` | 消息层级 |
| `maxDuration` | `number` | `0` | 自动关闭的最大时长，`0` 为不限制 |
| `clickToClose` | `boolean` | `false` | 点击消息关闭 |
| `pauseOnHover` | `boolean` | `false` | 鼠标悬停时暂停倒计时 |
| `prefix` | `string` | `'ew-'` | 类名、图标、动画与 CSS 变量前缀 |
| `onShow` | `function` | - | 消息显示后触发 |
| `onClose` | `function` | - | 消息关闭后触发，包含关闭原因 |

## 实例方法

```ts
const msg = ewMessage({ content: '更新内容', duration: 0 });

msg.update({ content: '新内容', type: 'success' }); // 就地更新
await msg.destroy(); // 销毁，返回 Promise
await msg.destroy({ animate: true }); // 带动画销毁
```

`Message.clearAll(container?)` / `ewMessage.clearAll(container?)` 可以清空指定容器内的全部消息：

```ts
import ewMessage, { Message } from 'ew-message';

await Message.clearAll('#app');
await ewMessage.clearAll();
```

## 类型与导出

```ts
import ewMessage, {
  Message,
  ewMessageEnumType,
  type ewMessageOption,
  type ewMessagePosition,
  type ewMessageCloseInfo
} from 'ew-message';
```

## 主题定制

样式已改为 CSS 变量，覆盖变量即可换肤，无需改选择器权重：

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

完整变量：`--ew-message-min-width`、`--ew-message-padding`、`--ew-message-radius`、`--ew-message-font-size`、`--ew-message-z-index`、`--ew-message-offset`、`--ew-message-horizontal-offset`、`--ew-message-icon-size`、`--ew-message-bg`、`--ew-message-border-color`、`--ew-message-color`。

> 自定义 `prefix` 时，需要同步用 `$prefix` 重新编译 SCSS，否则运行时类名与样式不匹配。

## 更新日志

- 0.0.1 ~ 0.0.4: 添加了消息提示框的基本功能。
- 0.0.5: 修改了 ts 类型导入。
- 0.0.6: 消息提示框添加了销毁 destroy 方法。
- 0.0.7: 完善了 ts 类型,新增了最大关闭时间属性 maxDuration,修改了默认关闭时间。
- 0.0.8: 新增了 showTypeIcon 和 typeIcon 属性以及 closeIcon，用于配置图标,新增了工具方法 createElement。
- 0.0.9: 新增了 container、immediate、removeClassName、removeClassNameSymbol 配置属性，新增了 on,off,addClass 工具方法。
- 0.1.0: 修复了 ts 类型错误，新增了 messageZIndex 属性。
- 0.1.1: 新增了 top 属性,新增了 startClassName 与 startClassNameSymbol 属性,新增了 removeClass 方法。
- 0.1.2: 修改了销毁消息提示框逻辑,增加了 isArray、isRemoveNode 方法。
- 0.1.3: 调整了代码结构，新增了 position 属性，新增了 isUndef 方法。
- 0.1.4: 移除 stylePrefix 以及监听样式是否加载的逻辑。
- 0.1.5: 移除了很多不必要的代码 api 和逻辑。
- 0.1.6: 修复了 ts 类型的问题,优化了一些代码，完善了单元测试,新增了 loading 消息提示框。
- 0.1.7: 修复了 ts 类型的问题, 修复了无法关闭消息提示框的问题。
- 0.1.8: 修复了消息提示框重定向位置的问题。
- 0.1.9: 支持 SSR 安全导入；新增 onShow/onClose、update、clearAll、html、position、offset、gap、maxCount、zIndex、maxDuration、clickToClose、pauseOnHover、prefix；样式改为 CSS 变量并修复动画、无障碍与打包入口问题。
- 0.1.10: 内置工具函数统一改用 `@ew-color-picker/utils`，并将其改为 peer 依赖（破坏性变更：移除 `ewMessage.util`，工具函数请直接从 `@ew-color-picker/utils` 引入；`addClass`/`hasClass`/`removeClass` 参数顺序调整为「元素, 类名」）；default/theme-first/theme-second 三套主题样式恢复独立编译；npm 发布改用 `files` 白名单；构建改用 `@rollup/plugin-typescript`。
- 0.1.11: 警告日志改走统一入口，复用 `@ew-color-picker/utils` 的样式日志（保留图标、颜色与时间戳，去掉品牌前缀），依赖升级到 `^2.0.18`；新增 GitHub Actions 打 tag 自动发布到 npm 的流程。
- 0.1.12: UMD 主产物（`ew-message.js` / `ew-message.min.js`）继续内联 `@ew-color-picker/utils`，CDN 单文件用法无需任何改动；新增精简版 `ew-message.external.min.js`（14.89 kB），页面已引入 utils 时可选用以避免重复打包；ESM/CJS 仍保持外部依赖。
- 0.1.13: 图标改用 CSS `mask-image`（data URI + `currentColor` 着色）渲染，替代 JS 内联 SVG，ESM 产物从 14.22 kB 降至 10.62 kB（gzip 5.24 → 3.81 kB）；`checkContainer`、`setStyle`、`setAttr` 统一改用 `@ew-color-picker/utils`（升级到 `^2.0.25`）；移除冗余 `isDev` 判断与死代码；npm 发布包只保留压缩产物（包体积 42.7 → 26.9 kB）。注意：图标节点由 `<svg>` 变为 `<i>`（类名不变），`ew-message.js` / `ew-message.esm.js` 不再发布到 npm。

更多详情参阅文档官网介绍[ew-message](https://eveningwater.github.io/ew-message/)。
