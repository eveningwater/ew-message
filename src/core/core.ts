import {
  utilAnimationAddClassNames,
  utilAnimationRemoveClassNames,
} from "../const/config";
import {
  checkContainer,
  handleAnimationNode,
  normalizeOptions,
} from "./method";
import {
  $$,
  addClass,
  create,
  createElement,
  isNodeContent,
  off,
  on,
  removeClass,
  removeNode,
  setAttr,
  setStyle,
  toArray,
} from "../utils/util";
import {
  ewMessageCloseInfo,
  ewMessageCloseReason,
  ewMessageOption,
  ewMessageResolvedOption,
} from "../const/options";

type DestroyOptions = {
  animate?: boolean;
};

const MESSAGE_HEIGHT_FALLBACK = 50;

export class Message {
  options: ewMessageResolvedOption;
  el: HTMLElement | null;
  closeBtnEl: HTMLElement | null;
  container: HTMLElement;
  instances: NodeListOf<HTMLElement> | null;
  private closeHandler: ((event?: Event) => void) | null = null;
  private keydownHandler: ((event: KeyboardEvent) => void) | null = null;
  private clickHandler: (() => void) | null = null;
  private mouseEnterHandler: (() => void) | null = null;
  private mouseLeaveHandler: (() => void) | null = null;
  private animationFrameId: number | null = null;
  private closeTimerId: ReturnType<typeof setTimeout> | null = null;
  private remainingDuration = 0;
  private timerStartedAt = 0;
  private shown = false;
  private closed = false;
  private destroyed = false;

  private static registry = new WeakMap<HTMLElement, Message[]>();

  constructor(options: ewMessageOption | string) {
    this.options = normalizeOptions(options);
    this.el = null;
    this.closeBtnEl = null;
    this.instances = null;
    this.container = checkContainer(this.options.container);
    this.register();
    this.render();
    this.enforceMaxCount();
  }

  static clearAll(container?: string | HTMLElement): Promise<void> {
    const target = checkContainer(container);
    const list = [...Message.getList(target)];
    return Promise.all(list.map((message) => message.destroy())).then(
      () => undefined
    );
  }

  destroy(options: DestroyOptions = {}): Promise<void> {
    if (this.destroyed) {
      return Promise.resolve();
    }
    return this.dispose("destroy", options.animate === true);
  }

  render(opt?: ewMessageOption) {
    if (this.destroyed) {
      return;
    }
    if (opt) {
      this.options = normalizeOptions({ ...this.options, ...opt });
    }
    const { element } = this.createMessage();
    this.animationAddNode(element, this.container);
    this.updateInstances();
    this.startTimer();
    this.emitShow();
  }

  update(opt: ewMessageOption): this {
    if (this.destroyed || !this.el) {
      return this;
    }
    const merged: ewMessageOption = { ...this.options, ...opt };
    if (opt.top !== undefined && opt.offset === undefined) {
      delete merged.offset;
    }
    const previousContainer = this.container;
    this.options = normalizeOptions(merged);
    const nextContainer =
      opt.container !== undefined
        ? checkContainer(opt.container)
        : previousContainer;
    if (nextContainer !== previousContainer) {
      this.unregister();
      this.container = nextContainer;
      this.register();
    }
    this.unbindInteractions();
    this.paint(this.el);
    this.updateInstances();
    this.startTimer();
    return this;
  }

  createMessage() {
    const element = create("div");
    this.el = element;
    this.paint(element);
    return {
      element,
      closeBtnEl: this.closeBtnEl,
    };
  }

  setTop(nodeList: NodeListOf<HTMLElement> | HTMLElement[]) {
    const nodes = toArray(nodeList as ArrayLike<HTMLElement>);
    if (nodes.length === 0) {
      return;
    }

    const { gap } = this.options;
    const base = this.options.offset;
    const offsetVarName = this.cssVarName("offset");
    const updateStyles = () => {
      nodes.forEach((node, index) => {
        const height = node.offsetHeight || MESSAGE_HEIGHT_FALLBACK;
        const finalOffset =
          index === 0
            ? base
            : `calc(${base} + ${index * (height + gap)}px)`;
        setStyle(node, offsetVarName, finalOffset);
      });
    };

    if (typeof requestAnimationFrame === "function" && typeof jest === "undefined") {
      this.animationFrameId = requestAnimationFrame(() => {
        updateStyles();
        this.animationFrameId = null;
      });
    } else {
      updateStyles();
    }
  }

  animationAddNode(el: HTMLElement, container: HTMLElement) {
    const { startClassName, prefix } = this.options;
    if (startClassName.length > 0) {
      handleAnimationNode(
        el,
        startClassName,
        prefix,
        [...utilAnimationAddClassNames],
        (res) => {
          res.forEach((className) => removeClass(el, className));
        }
      );
    }
    container.appendChild(el);
  }

  animationRemoveNode(el: HTMLElement, isDestroy = false): Promise<void> {
    return this.removeMessage(
      el,
      !isDestroy,
      isDestroy ? "destroy" : "manual"
    );
  }

  close(
    nodes: HTMLElement[] = [],
    time = 0,
    isDestroy = false,
    reason?: ewMessageCloseReason
  ) {
    const closeReason =
      reason ?? (isDestroy ? "destroy" : "manual");
    const targets = nodes.length > 0 ? nodes : this.el ? [this.el] : [];
    if (targets.length === 0) {
      this.emitClose(closeReason);
      return;
    }

    if (!isDestroy) {
      this.clearTimer();
    }

    const delay = this.effectiveDuration(Math.max(0, time));
    const closeHandler = () => {
      targets.forEach((item) => {
        void this.removeMessage(item, !isDestroy, closeReason);
      });
    };

    if (isDestroy) {
      closeHandler();
    } else if (delay <= 0) {
      this.closeTimerId = setTimeout(closeHandler, 0);
    } else {
      this.closeTimerId = setTimeout(closeHandler, delay);
    }
  }

  private paint(el: HTMLElement) {
    el.className = "";
    el.innerHTML = "";
    this.closeBtnEl = null;
    this.applyBaseAttributes(el);

    const { showTypeIcon, showClose, typeIcon } = this.options;
    if (showTypeIcon) {
      el.appendChild(typeIcon ? createElement(typeIcon) : this.createTypeIcon());
    }

    el.appendChild(this.createContent());
    if (showClose) {
      this.createCloseButton(el);
    }
    this.bindInteractions(el);
  }

  private applyBaseAttributes(el: HTMLElement) {
    const { prefix, type, center, position, zIndex } = this.options;
    addClass(
      el,
      [`${prefix}message`, `${prefix}message-${type}`]
    );
    if (center) {
      addClass(el, `${prefix}message-center`);
    }
    addClass(el, `${prefix}message-${position}`);
    setStyle(el, this.cssVarName("z-index"), String(zIndex));
    setAttr(el, {
      role: type === "error" ? "alert" : "status",
      "aria-live": type === "error" ? "assertive" : "polite",
      "aria-atomic": "true",
    });
  }

  private createContent(): HTMLElement {
    const p = create("p");
    const { content, html } = this.options;
    if (isNodeContent(content)) {
      p.appendChild(content);
    } else if (html) {
      p.appendChild(createElement(content));
    } else {
      p.textContent = content;
    }
    return p;
  }

  private createCloseButton(el: HTMLElement) {
    const { prefix, closeIcon: customCloseIcon } = this.options;
    const closeBtn = create("i");
    this.closeBtnEl = closeBtn;
    addClass(closeBtn, `${prefix}message-close`);
    setAttr(closeBtn, { role: "button", tabindex: 0, "aria-label": "Close" });
    closeBtn.appendChild(
      customCloseIcon ? createElement(customCloseIcon) : this.createCloseIcon()
    );

    this.closeHandler = (event?: Event) => {
      event?.stopPropagation();
      this.close([el], 0, false, "manual");
    };
    this.keydownHandler = (event: KeyboardEvent) => {
      if (
        event.key === "Enter" ||
        event.key === " " ||
        event.key === "Spacebar"
      ) {
        event.preventDefault();
        event.stopPropagation();
        this.close([el], 0, false, "manual");
      }
    };
    on(closeBtn, "click", this.closeHandler as EventListener);
    on(closeBtn, "keydown", this.keydownHandler as EventListener);
    el.appendChild(closeBtn);
  }

  private createTypeIcon(): HTMLElement {
    const { prefix, type } = this.options;
    const icon = create("i");
    addClass(icon, [`${prefix}message-icon`, `${prefix}message-${type}-icon`]);
    icon.setAttribute("aria-hidden", "true");
    return icon;
  }

  private createCloseIcon(): HTMLElement {
    const icon = create("i");
    addClass(icon, `${this.options.prefix}message-close-icon`);
    icon.setAttribute("aria-hidden", "true");
    return icon;
  }

  private bindInteractions(el: HTMLElement) {
    const { clickToClose, pauseOnHover } = this.options;
    if (clickToClose) {
      this.clickHandler = () => this.close([el], 0, false, "manual");
      on(el, "click", this.clickHandler);
    }
    if (pauseOnHover) {
      this.mouseEnterHandler = () => this.pauseTimer();
      this.mouseLeaveHandler = () => this.resumeTimer();
      on(el, "mouseenter", this.mouseEnterHandler);
      on(el, "mouseleave", this.mouseLeaveHandler);
    }
  }

  private unbindInteractions() {
    if (this.closeBtnEl && this.closeHandler) {
      off(this.closeBtnEl, "click", this.closeHandler as EventListener);
    }
    if (this.closeBtnEl && this.keydownHandler) {
      off(this.closeBtnEl, "keydown", this.keydownHandler as EventListener);
    }
    if (this.el && this.clickHandler) {
      off(this.el, "click", this.clickHandler);
    }
    if (this.el && this.mouseEnterHandler) {
      off(this.el, "mouseenter", this.mouseEnterHandler);
    }
    if (this.el && this.mouseLeaveHandler) {
      off(this.el, "mouseleave", this.mouseLeaveHandler);
    }
    this.closeHandler = null;
    this.keydownHandler = null;
    this.clickHandler = null;
    this.mouseEnterHandler = null;
    this.mouseLeaveHandler = null;
  }

  private startTimer() {
    this.clearTimer();
    const duration = this.effectiveDuration(this.options.duration);
    if (duration <= 0 || this.closed) {
      return;
    }
    this.remainingDuration = duration;
    this.timerStartedAt = Date.now();
    this.closeTimerId = setTimeout(() => {
      this.closeTimerId = null;
      this.close(this.el ? [this.el] : [], 0, false, "timeout");
    }, duration);
  }

  private pauseTimer() {
    if (!this.closeTimerId) {
      return;
    }
    this.clearTimer();
    const elapsed = Date.now() - this.timerStartedAt;
    this.remainingDuration = Math.max(0, this.remainingDuration - elapsed);
  }

  private resumeTimer() {
    if (this.remainingDuration <= 0 || this.closed) {
      return;
    }
    this.clearTimer();
    this.timerStartedAt = Date.now();
    this.closeTimerId = setTimeout(() => {
      this.closeTimerId = null;
      this.close(this.el ? [this.el] : [], 0, false, "timeout");
    }, this.remainingDuration);
  }

  private clearTimer() {
    if (this.closeTimerId) {
      clearTimeout(this.closeTimerId);
      this.closeTimerId = null;
    }
  }

  private effectiveDuration(duration: number) {
    const { maxDuration } = this.options;
    return maxDuration > 0 ? Math.min(duration, maxDuration) : duration;
  }

  private removeMessage(
    el: HTMLElement,
    animate: boolean,
    reason: ewMessageCloseReason
  ): Promise<void> {
    const finish = () => {
      this.unbindInteractions();
      removeNode(el);
      if (this.el === el) {
        this.el = null;
        this.closeBtnEl = null;
      }
      this.emitClose(reason);
      this.unregister();
      this.updateInstances();
    };

    if (!animate || this.options.removeClassName.length === 0) {
      finish();
      return Promise.resolve();
    }
    return this.animateRemoval(el).then(finish);
  }

  private animateRemoval(el: HTMLElement): Promise<void> {
    const { removeClassName, prefix } = this.options;
    if (removeClassName.length === 0) {
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      handleAnimationNode(
        el,
        removeClassName,
        prefix,
        [...utilAnimationRemoveClassNames],
        () => resolve()
      );
    });
  }

  private emitShow() {
    if (this.shown) {
      return;
    }
    this.shown = true;
    this.options.onShow?.({
      type: this.options.type,
      content: this.options.content,
    });
  }

  private emitClose(reason: ewMessageCloseReason) {
    if (this.closed) {
      return;
    }
    this.closed = true;
    const info: ewMessageCloseInfo = {
      type: this.options.type,
      content: this.options.content,
      reason,
    };
    this.options.onClose?.(info);
  }

  private updateInstances() {
    this.instances = $$(`.${this.options.prefix}message`, this.container);
    if (this.instances.length > 0) {
      this.setTop(this.instances);
    }
  }

  private enforceMaxCount() {
    const { maxCount } = this.options;
    if (maxCount <= 0) {
      return;
    }
    const list = Message.getList(this.container);
    if (list.length <= maxCount) {
      return;
    }
    const removable = list.filter((item) => item !== this && item.el);
    while (list.length > maxCount && removable.length > 0) {
      const oldest = removable.shift()!;
      void oldest.dispose("maxCount", false);
    }
  }

  private dispose(
    reason: ewMessageCloseReason,
    animate: boolean
  ): Promise<void> {
    this.destroyed = true;
    this.clearTimer();
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    const el = this.el;
    if (el) {
      return this.removeMessage(el, animate, reason);
    }
    this.unregister();
    this.emitClose(reason);
    return Promise.resolve();
  }

  private cssVarName(name: string) {
    return `--${this.options.prefix}message-${name}`;
  }

  private register() {
    const list = Message.getList(this.container);
    if (!list.includes(this)) {
      list.push(this);
    }
  }

  private unregister() {
    const list = Message.getList(this.container);
    const index = list.indexOf(this);
    if (index >= 0) {
      list.splice(index, 1);
    }
  }

  private static getList(container: HTMLElement): Message[] {
    let list = Message.registry.get(container);
    if (!list) {
      list = [];
      Message.registry.set(container, list);
    }
    return list;
  }
}
