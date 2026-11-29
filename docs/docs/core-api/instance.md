---
sidebar_position: 1
---

# 实例属性与实例方法接口

除了配置项之外，也可以使用实例属性与实例方法。以下内容按 0.1.9 的接口更新。

> ps: 如非必要，不建议直接使用这些实例属性与实例方法。

## 实例属性

### options

规范化后的配置对象，所有可选项都已被填充为最终值。如:

```ts
const msg = ewMessage("这是一个默认的消息提示框");
console.log(msg.options); // { content: "这是一个默认的消息提示框", type: "info", ... }
```

### el

消息提示框的根元素，关闭或销毁后会变为 `null`。

### closeBtnEl

消息提示框的关闭按钮元素，未显示关闭按钮时为 `null`。

### instances

当前容器内的消息元素集合（`NodeListOf<HTMLElement>`）。

### container

消息实际挂载的容器元素。未传入 `container` 时为 `document.body`，在构造消息时才解析。

## 实例方法

### destroy (0.0.6 版本新增，0.1.9 起返回 Promise)

销毁消息并返回 `Promise<void>`。默认立即移除，传 `{ animate: true }` 时会先执行 `removeClassName` 动画，结束后再移除。

```ts
const msg = ewMessage("这是一个默认的消息提示框");
await msg.destroy(); // 立即销毁
await msg.destroy({ animate: true }); // 带动画销毁
```

销毁会同时清理定时器、动画帧与事件监听，并触发一次 `onClose({ reason: "destroy" })`。

### update (0.1.9 新增)

就地更新当前消息，不会追加新消息，返回实例本身。

```ts
const msg = ewMessage({ content: "旧内容", duration: 0 });
msg.update({ content: "新内容", type: "success" });
```

### render

渲染消息的核心方法。传入配置对象时会合并到当前配置并重新渲染一条消息，一般不需要直接调用。

### createMessage

创建消息的根元素并返回 `{ element, closeBtnEl }`，一般不需要直接调用。

### setTop

重新计算同容器内消息的偏移量。0.1.9 起写入的是 CSS 变量 `--ew-message-offset`，而不是内联 `top`，因此可以被主题变量覆盖。

### close

手动关闭消息，参数依次为：

1. `nodes`: 要关闭的元素集合，默认当前消息
2. `time`: 延迟时间（ms），默认 `0`
3. `isDestroy`: 是否跳过动画直接移除，默认 `false`
4. `reason`: 关闭原因，默认 `manual`，可选 `timeout` / `manual` / `destroy` / `maxCount`

```ts
const msg = ewMessage("这是一个默认的消息提示框");
msg.close([msg.el], 1000); // 1s 后移除
msg.close([msg.el], 0, false, "manual"); // 立即移除并标记为手动关闭
```

### animationRemoveNode (0.0.9 新增，0.1.9 起返回 Promise)

为消息移除添加动画，返回 `Promise<void>`，一般不需要直接调用。

### animationAddNode (0.1.1 新增)

为消息出现添加动画，一般不需要直接调用。

## 静态方法

### Message.clearAll(container?)

清空指定容器内的全部消息，返回 `Promise<void>`。`container` 可以是选择器字符串或 DOM 元素，默认 `document.body`。也可以通过 `ewMessage.clearAll(container?)` 调用。

```ts
import ewMessage, { Message } from "ew-message";

await Message.clearAll("#app");
await ewMessage.clearAll();
```
