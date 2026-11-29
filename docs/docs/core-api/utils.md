---
sidebar_position: 1
---

# 内置工具函数接口

插件内部使用的工具函数全部来自 `@ew-color-picker/utils`，该包是 `ew-message` 的 peer 依赖，不会重复打包或重复安装。使用前安装一次即可：

```bash
npm i @ew-color-picker/utils
```

```ts
import * as util from '@ew-color-picker/utils';
// 以下的 util 均指这里
```

以下是部分工具函数描述，具体以 `@ew-color-picker/utils` 代码为准。

## isFunction

该工具函数表示判断是否是一个函数，传入一个需要判断的参数。如:

```ts
const testFn = function () {
  console.log('这是一个函数');
};
util.isFunction(testFn); // true
util.isFunction(null); // false
```

## isDom

该工具函数表示判断是否是一个 dom 元素，传入一个需要判断参数。在无 `window` 的环境（如 SSR）中会安全返回 `false`。如:

```ts
const div = document.querySelector('#app');
util.isDom(div); // true;
util.isDom(1); // false;
```

## isShallowObject

该工具函数表示判断是否是一个对象（数组也算），传入一个需要判断的参数。如:

```ts
util.isShallowObject({}); // true;
util.isShallowObject([]); // true;
util.isShallowObject(function () {
  console.log(1);
}); // false;
util.isShallowObject(111); // false;
```

## isString

该工具函数表示判断是否是一个字符串，传入一个需要判断的参数。如:

```ts
util.isString('111'); // true;
util.isString(111); // false
```

## isValidNumber

该工具函数表示判断是否是一个有效数值（排除 `NaN`），传入一个需要判断的参数。如:

```ts
util.isValidNumber(123); // true;
util.isValidNumber(NaN); // false;
util.isValidNumber('1111'); // false
```

## hasOwn

该工具函数表示某个属性是否在某个对象上，传入 2 个参数，第一个参数是一个对象，第二个参数是一个属性名。如:

```ts
const obj = { name: 'eveningwater' };
util.hasOwn(obj, 'name'); // true;
util.hasOwn(obj, 'age'); // false;
```

## toArray

该工具函数用于将伪数组转换成真正的数组，传入一个需要转换的值。如:

```ts
// 假设页面有多个<div class="list-item"></div>的元素
const listItems = document.querySelectorAll('.list-item');
util.toArray(listItems); // 一个包含多个div元素的数组
```

## $

该工具函数用于获取 dom 元素，有两个参数，第一个参数是一个字符串，第二个参数是一个 dom 元素。如:

```ts
const app = util.$('#app');
util.$('.child', app);
```

## $$

该工具函数用于获取 dom 元素集合即 NodeList,参数同\$方法。如:

```ts
const app = util.$('#app');
util.$$('.child', app);
util.$$('.child');
```

## createByTemplate

该工具函数用于根据模板字符串创建一个 `DocumentFragment`，模板字符串可以带入子元素，如:

```ts
const fragment = util.createByTemplate(`<div><span></span></div>`);
console.log(fragment); // DocumentFragment，可通过 appendChild 挂载
```

## create

该工具函数用于根据标签名创建一个 DOM 元素，如:

```ts
const div = util.create('div');
util.addClass(div, 'box');
```

## hasClass

该工具函数用于判断元素是否包含某个类名，参数依次为元素、类名，如:

```ts
const app = util.$('#app');
util.hasClass(app, 'app'); // true 或 false
```

## removeElement

该工具函数用于移除一个 DOM 节点，内部会优先使用父节点移除，必要时回退到 `remove()`，如:

```ts
const app = util.$('#app');
util.removeElement(app);
```

## addClass(0.0.9 新增)

该工具函数用于给 dom 元素添加类名，第一个参数是元素，第二个参数支持字符串或字符串数组，如:

```ts
util.addClass(util.$('#app'), 'app');
util.addClass(util.$('#app'), ['app', 'active']);
// 给 id 为 app 的元素添加 app 与 active 类名
```

## removeClass(0.1.1 新增)

该工具函数用于给 dom 元素移除类名，参数同 addClass，如:

```ts
util.removeClass(util.$('#app'), 'app');
util.removeClass(util.$('#app'), ['app', 'active']);
// 移除 id 为 app 元素上的 app 与 active 类名
```

## off(0.0.9 新增)

该方法用于给移除一个事件监听器，传入四个参数，第一个为 DOM 元素，第二个为事件名，第三个参数为事件监听器，第四个参数为一个布尔值。如:

```ts
const test = document.getElementById('test');
const handler = e => console.log(e.target.tagName);
util.off(test, 'click', handler);
```

## on(0.0.9 新增)

该方法用于添加一个事件监听器，参数等同 off 方法。如:

```ts
const test = document.getElementById('test');
const handler = e => console.log(e.target.tagName);
util.on(test, 'click', handler);
```

## isArray(0.1.2 新增)

该方法用于判断值是否是一个数组，参数为任意值。如:

```ts
const arr = [1, 2, 3];
util.isArray(arr); // true
```

## isRemoveNode(0.1.2 新增)

该方法用于判断一个节点是否可以被删除，参数为任意 DOM 节点元素。如:

```ts
const test = document.getElementById('test');
util.isRemoveNode(test); // true
```

## isNode

该工具函数用于判断一个值是否是 DOM 节点，常用于 `content` 是否可以直接挂载。SSR 环境下不会访问 `Node` 全局变量。如:

```ts
util.isNode(document.createElement('span')); // true
util.isNode('text'); // false
```
