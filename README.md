[English](./README.md) | [简体中文](./README.CN.md)

# ew-message

[![NPM version](https://img.shields.io/npm/v/ew-message.svg?color=red)](https://www.npmjs.com/package/ew-message)
![npm](https://img.shields.io/npm/dw/ew-message)
![npm](https://img.shields.io/npm/dt/ew-message)
[![GitHub stars](https://img.shields.io/github/stars/eveningwater/ewMessage.svg?color=#42b983)](https://github.com/eveningwater/ewMessage/stargazers)
[![GitHub stars](https://github.com/eveningwater/ewMessage/network/members)](https://github.com/eveningwater/ewMessage/network/members)

A message plugin encapsulated based on typescript.

## Features

- Five types: `info`, `success`, `warning`, `error`, `loading`
- Auto close, manual close, click to close, pause on hover, enter/leave animations
- Position, offset, gap, z-index and per-container count limit
- Plain text by default, opt into HTML with `html: true`
- Fully themeable with CSS variables and a configurable class prefix
- Safe to import in SSR environments
- Built-in accessibility semantics (`role` / `aria-live` / keyboard close)

## Installation and Usage

### Installation

```bash
npm install ew-message
# or
yarn add ew-message
```

`ew-message` depends on `@ew-color-picker/utils`, which is declared as a peer dependency so it is never bundled twice. npm 7+ / pnpm 8+ installs it automatically; if your package manager does not handle peer dependencies, install it explicitly:

```bash
npm install ew-message @ew-color-picker/utils
```

### Import

```js
import ewMessage from 'ew-message';
// styles are explicit
import 'ew-message/style.css';
```

CDN is also supported (the UMD build bundles `@ew-color-picker/utils`, so a single file is enough, which keeps historical usage working):

```html
<link rel="stylesheet" href="https://www.unpkg.com/ew-message/dist/ew-message.min.css" />
<script src="https://www.unpkg.com/ew-message/dist/ew-message.min.js"></script>
```

If `@ew-color-picker/utils` is already loaded on the page, use the slim `ew-message.external.min.js` (~14.9kB, no duplicate code) and load its UMD script first (global `Utils`):

```html
<script src="https://www.unpkg.com/@ew-color-picker/utils/dist/utils.min.js"></script>
<script src="https://www.unpkg.com/ew-message/dist/ew-message.external.min.js"></script>
```

### Basic usage

```js
const msg = ewMessage('the default message');
const msg2 = ewMessage({
  content: 'the default message',
  type: 'success'
});
// shorthand
ewMessage.success('success');
ewMessage.error({ content: 'failed', position: 'top-right' });
```

## Options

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

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `content` | `string \| Node` | `''` | Message content |
| `center` | `boolean` | `false` | Center the content |
| `type` | `string` | `'info'` | Message type, unknown values fall back to `info` |
| `duration` | `number` | `2000` | Auto close delay, `0` means persistent |
| `showClose` | `boolean` | `true` | Show the close button |
| `showTypeIcon` | `boolean` | `true` | Show the type icon |
| `typeIcon` | `string` | - | Custom type icon (HTML string) |
| `closeIcon` | `string` | - | Custom close icon (HTML string) |
| `container` | `string \| HTMLElement` | `document.body` | Mount container, resolved lazily |
| `removeClassName` | `string[]` | `[]` | Leave animation classes, built-in `fadeOut`, `scaleUp` |
| `startClassName` | `string[]` | `[]` | Enter animation classes, built-in `fadeIn`, `scaleDown` |
| `top` | `number \| string` | `25` | Legacy alias of `offset` |
| `html` | `boolean` | `false` | Parse `content` as HTML |
| `position` | `string` | `'top'` | Position, supports `top` / `bottom` and left/right variants |
| `offset` | `number \| string` | `25` | Offset from the viewport edge, supports `px`, `%`, `rem`, etc. |
| `gap` | `number` | `10` | Gap between stacked messages (px) |
| `maxCount` | `number` | `0` | Max messages per container, `0` means unlimited |
| `zIndex` | `number` | `1000` | Message z-index |
| `maxDuration` | `number` | `0` | Max auto close delay, `0` means unlimited |
| `clickToClose` | `boolean` | `false` | Close the message on click |
| `pauseOnHover` | `boolean` | `false` | Pause the countdown on hover |
| `prefix` | `string` | `'ew-'` | Prefix for classes, icons, animations and CSS variables |
| `onShow` | `function` | - | Fired after the message is shown |
| `onClose` | `function` | - | Fired after the message is closed, includes the reason |

## Instance methods

```ts
const msg = ewMessage({ content: 'before', duration: 0 });

msg.update({ content: 'after', type: 'success' }); // update in place
await msg.destroy(); // destroy, returns a Promise
await msg.destroy({ animate: true }); // destroy with animation
```

`Message.clearAll(container?)` / `ewMessage.clearAll(container?)` clears every message in a container:

```ts
import ewMessage, { Message } from 'ew-message';

await Message.clearAll('#app');
await ewMessage.clearAll();
```

## Types and exports

```ts
import ewMessage, {
  Message,
  ewMessageEnumType,
  type ewMessageOption,
  type ewMessagePosition,
  type ewMessageCloseInfo
} from 'ew-message';
```

## Theming

Styles are now driven by CSS variables, so theming does not require selector overrides:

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

Available variables: `--ew-message-min-width`, `--ew-message-padding`, `--ew-message-radius`, `--ew-message-font-size`, `--ew-message-z-index`, `--ew-message-offset`, `--ew-message-horizontal-offset`, `--ew-message-icon-size`, `--ew-message-bg`, `--ew-message-border-color`, `--ew-message-color`.

> When using a custom `prefix`, rebuild the SCSS with a matching `$prefix`; otherwise runtime classes and styles will not match.

## Update log

- 0.0.1 ~ 0.0.4: Added basic functions of message.
- 0.0.5: update the ts about import.
- 0.0.6: add destroy method.
- 0.0.7: Improved the typescript, added the maximum closing time attribute maxDuration, and modified the default closing time.
- 0.0.8: Added showTypeIcon and typeIcon attributes and closeIcon for configuring icons, and added the tool method createElement.
- 0.0.9: Added container, immediate, removeClassName, removeClassNameSymbol configuration attributes, and added on, off, addClass tool methods.
- 0.1.0: Fixed ts type errors, added messageZIndex attribute.
- 0.1.1: Added top attribute, added startClassName and startClassNameSymbol attributes, and added removeClass method.
- 0.1.2: Modified the logic of destroying the message, added isArray and isRemoveNode methods.
- 0.1.3: Adjusted the code structure, added position attribute, and added isUndef method.
- 0.1.4: Removed stylePrefix and the logic of monitoring whether the style is loaded.
- 0.1.5: Removed a lot of unnecessary code APIs and logic.
- 0.1.6: Fixed ts type issues, optimized some codes, improved unit tests, and added a loading message.
- 0.1.7: Fixed ts type issues, fixed the problem of being unable to close the message.
- 0.1.8: Fixed a problem with redirect location.
- 0.1.9: SSR-safe import; added onShow/onClose, update, clearAll, html, position, offset, gap, maxCount, zIndex, maxDuration, clickToClose, pauseOnHover and prefix; CSS variable theming, animation, accessibility and packaging fixes.
- 0.1.10: Built-in utils now come from `@ew-color-picker/utils` and it is a peer dependency (breaking: `ewMessage.util` is removed, import the utils from `@ew-color-picker/utils` instead; `addClass`/`hasClass`/`removeClass` take the element first); default/theme-first/theme-second styles are compiled separately again; npm package uses a `files` whitelist; build switched to `@rollup/plugin-typescript`.
- 0.1.11: Warnings go through a unified logger that reuses the styled output of `@ew-color-picker/utils` (icon, color and timestamp kept, brand prefix removed), dependency bumped to `^2.0.18`; added a GitHub Actions workflow that publishes to npm on tag push.
- 0.1.12: The main UMD builds (`ew-message.js` / `ew-message.min.js`) keep bundling `@ew-color-picker/utils`, so single-file CDN usage needs no change; added a slim `ew-message.external.min.js` (14.89 kB) for pages that already load the utils UMD build; ESM/CJS stay external.
- 0.1.13: Icons are now rendered with CSS `mask-image` (data URIs, colored by `currentColor`) instead of inline SVG, cutting the ESM bundle from 14.22 kB to 10.62 kB (gzip 5.24 → 3.81 kB); `checkContainer`, `setStyle` and `setAttr` now come from `@ew-color-picker/utils` (bumped to `^2.0.25`); redundant `isDev` checks and dead code removed; npm package only ships the minified builds (package size 42.7 → 26.9 kB). Note: icon nodes are `<i>` elements now (class names unchanged), and `ew-message.js` / `ew-message.esm.js` are no longer published to npm.

For more details, please refer to the official website introduction [ew-message](https://eveningwater.github.io/ew-message/).
