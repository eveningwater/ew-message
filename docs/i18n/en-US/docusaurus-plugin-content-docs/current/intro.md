# ew-message

[![NPM version](https://img.shields.io/npm/v/ew-message.svg?color=red)](https://www.npmjs.com/package/ew-message)
![npm](https://img.shields.io/npm/dw/ew-message)
![npm](https://img.shields.io/npm/dt/ew-message)
[![GitHub stars](https://img.shields.io/github/stars/eveningwater/ewMessage.svg?color=#42b983)](https://github.com/eveningwater/ewMessage/stargazers)
[![GitHub stars](https://github.com/eveningwater/ewMessage/network/members)](https://github.com/eveningwater/ewMessage/network/members)

A message plugin encapsulated based on typescript.

## Installation and Usage

### Installation

```bash
npm install ew-message
# or
yarn add ew-message
```

`@ew-color-picker/utils` is a peer dependency; npm 7+ / pnpm 8+ installs it automatically.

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

If `@ew-color-picker/utils` is already loaded on the page, use the slim `ew-message.external.min.js` (no duplicate code) and load its UMD script first (global `Utils`):

```html
<script src="https://www.unpkg.com/@ew-color-picker/utils/dist/utils.min.js"></script>
<script src="https://www.unpkg.com/ew-message/dist/ew-message.external.min.js"></script>
```

### Basic usage

```js
const msg1 = ewMessage('the default message');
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

See the [parameter api](./core-api/api) for the full option reference.

## Update log

Please refer to the [changelog](https://www.npmjs.com/package/ew-message).
