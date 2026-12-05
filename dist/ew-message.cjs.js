/*!
 * ewMeassage.js v0.1.13
 * (c) 2023-2026 eveningwater 
 * Released under the MIT License.
 */
'use strict';

var utils = require('@ew-color-picker/utils');

var ewMessageEnumType;
(function (ewMessageEnumType) {
    ewMessageEnumType["success"] = "success";
    ewMessageEnumType["info"] = "info";
    ewMessageEnumType["warning"] = "warning";
    ewMessageEnumType["error"] = "error";
    ewMessageEnumType["loading"] = "loading";
})(ewMessageEnumType || (ewMessageEnumType = {}));

const typeMap = {
    success: ewMessageEnumType.success,
    info: ewMessageEnumType.info,
    warning: ewMessageEnumType.warning,
    error: ewMessageEnumType.error,
    loading: ewMessageEnumType.loading
};
const messageTypeList = Object.values(ewMessageEnumType);
const messagePositionList = [
    "top",
    "top-left",
    "top-right",
    "bottom",
    "bottom-left",
    "bottom-right"
];
const defaultMessageOption = Object.freeze({
    content: '',
    center: false,
    type: ewMessageEnumType.info,
    duration: 2000,
    showClose: true,
    showTypeIcon: true,
    container: undefined,
    removeClassName: [],
    startClassName: [],
    top: undefined,
    html: false,
    position: "top",
    offset: `${25}px`,
    gap: 10,
    maxCount: 0,
    zIndex: 1000,
    maxDuration: 0,
    clickToClose: false,
    pauseOnHover: false,
    prefix: "ew-",
    onShow: undefined,
    onClose: undefined
});
const utilAnimationRemoveClassNames = Object.freeze(['fadeOut', 'scaleUp']);
const utilAnimationAddClassNames = Object.freeze(['fadeIn', 'scaleDown']);
const baseTopUnit = 25;

const MESSAGE_WARNING_PREFIX = '[Message Warning]: ';
const MESSAGE_DOCUMENT_WARNING = `${MESSAGE_WARNING_PREFIX}document is not available in the current environment.`;

// 包内 isShallowObject 与这里的 isObject 语义一致（含数组、排除 null），仅补上泛型守卫
const isObject$1 = (v) => utils.isShallowObject(v);
// 包内 isDev 在构建期就被折叠成了固定值（esm 恒 true、min 恒 false），
// 这里保留运行时读取，跟随 ewMessage 自身的构建替换
const isDev = () => !!false;

var util = /*#__PURE__*/Object.freeze({
    __proto__: null,
    isObject: isObject$1,
    isDev: isDev,
    $$: utils.$$,
    addClass: utils.addClass,
    checkContainer: utils.checkContainer,
    create: utils.create,
    createElement: utils.createByTemplate,
    hasClass: utils.hasClass,
    hasOwn: utils.hasOwn,
    isArray: utils.isArray,
    isFunction: utils.isFunction,
    isNodeContent: utils.isNode,
    isRemoveNode: utils.isRemoveNode,
    isString: utils.isString,
    isNumber: utils.isValidNumber,
    off: utils.off,
    on: utils.on,
    removeClass: utils.removeClass,
    removeNode: utils.removeElement,
    setAttr: utils.setAttr,
    setStyle: utils.setStyle,
    toArray: utils.toArray,
    wrapperArrayValue: utils.wrapperArrayValue
});

// 复用 @ew-color-picker/utils 的样式日志（图标、颜色、时间戳），不带品牌前缀；
// 包内的 dev 判断会被构建期折叠，这里传 false 关掉，是否输出统一由 ewMessage 的 isDev() 控制
utils.createConsoleLogger({ dev: false });
const warn = (message) => {
};

const CSS_LENGTH_REGEXP = /^-?(?:\d+|\d*\.\d+)(px|%|rem|em|vh|vw|vmin|vmax|ex|ch)$/;
const NUMBER_REGEXP = /^-?(?:\d+|\d*\.\d+)$/;
const ANIMATION_FALLBACK_DURATION = 350;
const isMessageType = (type) => utils.isString(type) && messageTypeList.includes(type);
const isMessagePosition = (position) => utils.isString(position) && messagePositionList.includes(position);
const normalizeOptions = (option) => {
    const optionObject = isObject$1(option) ? option : {};
    utils.hasOwn(optionObject, "duration");
    const result = {
        ...defaultMessageOption,
        removeClassName: [...defaultMessageOption.removeClassName],
        startClassName: [...defaultMessageOption.startClassName]
    };
    if (utils.isString(option)) {
        result.content = option;
    }
    else if (isObject$1(option)) {
        Object.assign(result, option);
    }
    if (!isMessageType(result.type)) {
        result.type = ewMessageEnumType.info;
    }
    if (!utils.isString(result.content) && !utils.isNode(result.content)) {
        result.content = "";
    }
    if (!utils.isValidNumber(result.duration) || result.duration < 0) {
        result.duration = defaultMessageOption.duration;
    }
    if (!utils.isArray(result.removeClassName)) {
        result.removeClassName = [];
    }
    else {
        result.removeClassName = result.removeClassName.filter(utils.isString);
    }
    if (!utils.isArray(result.startClassName)) {
        result.startClassName = [];
    }
    else {
        result.startClassName = result.startClassName.filter(utils.isString);
    }
    if (!isMessagePosition(result.position)) {
        if (result.position !== undefined) ;
        result.position = defaultMessageOption.position;
    }
    result.offset = getOffsetTop(utils.hasOwn(optionObject, "offset")
        ? optionObject.offset
        : utils.hasOwn(optionObject, "top")
            ? optionObject.top
            : result.offset);
    result.center = !!result.center;
    result.html = !!result.html;
    result.showClose = !!result.showClose;
    result.showTypeIcon = !!result.showTypeIcon;
    result.clickToClose = !!result.clickToClose;
    result.pauseOnHover = !!result.pauseOnHover;
    result.gap = utils.isValidNumber(result.gap) && result.gap >= 0 ? result.gap : defaultMessageOption.gap;
    result.maxCount =
        utils.isValidNumber(result.maxCount) && result.maxCount >= 0
            ? Math.floor(result.maxCount)
            : defaultMessageOption.maxCount;
    result.zIndex = utils.isValidNumber(result.zIndex) ? result.zIndex : defaultMessageOption.zIndex;
    result.maxDuration =
        utils.isValidNumber(result.maxDuration) && result.maxDuration > 0
            ? result.maxDuration
            : defaultMessageOption.maxDuration;
    result.prefix =
        utils.isString(result.prefix) && result.prefix.trim()
            ? result.prefix.trim()
            : defaultMessageOption.prefix;
    if (!result.prefix.endsWith("-")) {
        result.prefix += "-";
    }
    result.onShow = utils.isFunction(result.onShow) ? result.onShow : undefined;
    result.onClose = utils.isFunction(result.onClose) ? result.onClose : undefined;
    return result;
};
const getOffsetTop = (top) => {
    if (utils.isValidNumber(top)) {
        return `${top}px`;
    }
    if (utils.isString(top)) {
        const value = top.trim();
        if (!value) {
            return `${baseTopUnit}px`;
        }
        if (NUMBER_REGEXP.test(value)) {
            return `${value}px`;
        }
        if (CSS_LENGTH_REGEXP.test(value)) {
            return value;
        }
    }
    return `${baseTopUnit}px`;
};
const handleAnimationNode = (el, classNameList, stylePrefix, existClassNames, callback) => {
    const finalClassNames = [];
    classNameList.forEach((className) => {
        const value = className.trim();
        if (!value) {
            return;
        }
        const finalName = existClassNames.includes(value)
            ? `${stylePrefix}message-${value}`
            : value;
        if (!finalClassNames.includes(finalName)) {
            finalClassNames.push(finalName);
        }
    });
    if (finalClassNames.length === 0) {
        callback?.(finalClassNames);
        return;
    }
    finalClassNames.forEach((className) => utils.addClass(el, className));
    let finished = false;
    let timer = null;
    const finish = () => {
        if (finished) {
            return;
        }
        finished = true;
        if (timer) {
            clearTimeout(timer);
            timer = null;
        }
        el.removeEventListener("animationend", animationEndHandler);
        callback?.(finalClassNames);
    };
    const animationEndHandler = () => finish();
    utils.on(el, "animationend", animationEndHandler);
    // 兜底：宿主主题覆盖或移除动画时，避免节点永远无法移除
    timer = setTimeout(finish, ANIMATION_FALLBACK_DURATION);
};
const checkContainer = (el) => {
    // 包内实现不处理 document 缺失的场景，SSR 下补一个更明确的错误
    if (typeof document === "undefined" || !document.body) {
        throw new Error(MESSAGE_DOCUMENT_WARNING);
    }
    return utils.checkContainer(el, { warn });
};

const MESSAGE_HEIGHT_FALLBACK = 50;
class Message {
    options;
    el;
    closeBtnEl;
    container;
    instances;
    closeHandler = null;
    keydownHandler = null;
    clickHandler = null;
    mouseEnterHandler = null;
    mouseLeaveHandler = null;
    animationFrameId = null;
    closeTimerId = null;
    remainingDuration = 0;
    timerStartedAt = 0;
    shown = false;
    closed = false;
    destroyed = false;
    static registry = new WeakMap();
    constructor(options) {
        this.options = normalizeOptions(options);
        this.el = null;
        this.closeBtnEl = null;
        this.instances = null;
        this.container = checkContainer(this.options.container);
        this.register();
        this.render();
        this.enforceMaxCount();
    }
    static clearAll(container) {
        const target = checkContainer(container);
        const list = [...Message.getList(target)];
        return Promise.all(list.map((message) => message.destroy())).then(() => undefined);
    }
    destroy(options = {}) {
        if (this.destroyed) {
            return Promise.resolve();
        }
        return this.dispose("destroy", options.animate === true);
    }
    render(opt) {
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
    update(opt) {
        if (this.destroyed || !this.el) {
            return this;
        }
        const merged = { ...this.options, ...opt };
        if (opt.top !== undefined && opt.offset === undefined) {
            delete merged.offset;
        }
        const previousContainer = this.container;
        this.options = normalizeOptions(merged);
        const nextContainer = opt.container !== undefined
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
        const element = utils.create("div");
        this.el = element;
        this.paint(element);
        return {
            element,
            closeBtnEl: this.closeBtnEl,
        };
    }
    setTop(nodeList) {
        const nodes = utils.toArray(nodeList);
        if (nodes.length === 0) {
            return;
        }
        const { gap } = this.options;
        const base = this.options.offset;
        const offsetVarName = this.cssVarName("offset");
        const updateStyles = () => {
            nodes.forEach((node, index) => {
                const height = node.offsetHeight || MESSAGE_HEIGHT_FALLBACK;
                const finalOffset = index === 0
                    ? base
                    : `calc(${base} + ${index * (height + gap)}px)`;
                utils.setStyle(node, offsetVarName, finalOffset);
            });
        };
        if (typeof requestAnimationFrame === "function" && typeof jest === "undefined") {
            this.animationFrameId = requestAnimationFrame(() => {
                updateStyles();
                this.animationFrameId = null;
            });
        }
        else {
            updateStyles();
        }
    }
    animationAddNode(el, container) {
        const { startClassName, prefix } = this.options;
        if (startClassName.length > 0) {
            handleAnimationNode(el, startClassName, prefix, [...utilAnimationAddClassNames], (res) => {
                res.forEach((className) => utils.removeClass(el, className));
            });
        }
        container.appendChild(el);
    }
    animationRemoveNode(el, isDestroy = false) {
        return this.removeMessage(el, !isDestroy, isDestroy ? "destroy" : "manual");
    }
    close(nodes = [], time = 0, isDestroy = false, reason) {
        const closeReason = reason ?? (isDestroy ? "destroy" : "manual");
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
        }
        else if (delay <= 0) {
            this.closeTimerId = setTimeout(closeHandler, 0);
        }
        else {
            this.closeTimerId = setTimeout(closeHandler, delay);
        }
    }
    paint(el) {
        el.className = "";
        el.innerHTML = "";
        this.closeBtnEl = null;
        this.applyBaseAttributes(el);
        const { showTypeIcon, showClose, typeIcon } = this.options;
        if (showTypeIcon) {
            el.appendChild(typeIcon ? utils.createByTemplate(typeIcon) : this.createTypeIcon());
        }
        el.appendChild(this.createContent());
        if (showClose) {
            this.createCloseButton(el);
        }
        this.bindInteractions(el);
    }
    applyBaseAttributes(el) {
        const { prefix, type, center, position, zIndex } = this.options;
        utils.addClass(el, [`${prefix}message`, `${prefix}message-${type}`]);
        if (center) {
            utils.addClass(el, `${prefix}message-center`);
        }
        utils.addClass(el, `${prefix}message-${position}`);
        utils.setStyle(el, this.cssVarName("z-index"), String(zIndex));
        utils.setAttr(el, {
            role: type === "error" ? "alert" : "status",
            "aria-live": type === "error" ? "assertive" : "polite",
            "aria-atomic": "true",
        });
    }
    createContent() {
        const p = utils.create("p");
        const { content, html } = this.options;
        if (utils.isNode(content)) {
            p.appendChild(content);
        }
        else if (html) {
            p.appendChild(utils.createByTemplate(content));
        }
        else {
            p.textContent = content;
        }
        return p;
    }
    createCloseButton(el) {
        const { prefix, closeIcon: customCloseIcon } = this.options;
        const closeBtn = utils.create("i");
        this.closeBtnEl = closeBtn;
        utils.addClass(closeBtn, `${prefix}message-close`);
        utils.setAttr(closeBtn, { role: "button", tabindex: 0, "aria-label": "Close" });
        closeBtn.appendChild(customCloseIcon ? utils.createByTemplate(customCloseIcon) : this.createCloseIcon());
        this.closeHandler = (event) => {
            event?.stopPropagation();
            this.close([el], 0, false, "manual");
        };
        this.keydownHandler = (event) => {
            if (event.key === "Enter" ||
                event.key === " " ||
                event.key === "Spacebar") {
                event.preventDefault();
                event.stopPropagation();
                this.close([el], 0, false, "manual");
            }
        };
        utils.on(closeBtn, "click", this.closeHandler);
        utils.on(closeBtn, "keydown", this.keydownHandler);
        el.appendChild(closeBtn);
    }
    createTypeIcon() {
        const { prefix, type } = this.options;
        const icon = utils.create("i");
        utils.addClass(icon, [`${prefix}message-icon`, `${prefix}message-${type}-icon`]);
        icon.setAttribute("aria-hidden", "true");
        return icon;
    }
    createCloseIcon() {
        const icon = utils.create("i");
        utils.addClass(icon, `${this.options.prefix}message-close-icon`);
        icon.setAttribute("aria-hidden", "true");
        return icon;
    }
    bindInteractions(el) {
        const { clickToClose, pauseOnHover } = this.options;
        if (clickToClose) {
            this.clickHandler = () => this.close([el], 0, false, "manual");
            utils.on(el, "click", this.clickHandler);
        }
        if (pauseOnHover) {
            this.mouseEnterHandler = () => this.pauseTimer();
            this.mouseLeaveHandler = () => this.resumeTimer();
            utils.on(el, "mouseenter", this.mouseEnterHandler);
            utils.on(el, "mouseleave", this.mouseLeaveHandler);
        }
    }
    unbindInteractions() {
        if (this.closeBtnEl && this.closeHandler) {
            utils.off(this.closeBtnEl, "click", this.closeHandler);
        }
        if (this.closeBtnEl && this.keydownHandler) {
            utils.off(this.closeBtnEl, "keydown", this.keydownHandler);
        }
        if (this.el && this.clickHandler) {
            utils.off(this.el, "click", this.clickHandler);
        }
        if (this.el && this.mouseEnterHandler) {
            utils.off(this.el, "mouseenter", this.mouseEnterHandler);
        }
        if (this.el && this.mouseLeaveHandler) {
            utils.off(this.el, "mouseleave", this.mouseLeaveHandler);
        }
        this.closeHandler = null;
        this.keydownHandler = null;
        this.clickHandler = null;
        this.mouseEnterHandler = null;
        this.mouseLeaveHandler = null;
    }
    startTimer() {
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
    pauseTimer() {
        if (!this.closeTimerId) {
            return;
        }
        this.clearTimer();
        const elapsed = Date.now() - this.timerStartedAt;
        this.remainingDuration = Math.max(0, this.remainingDuration - elapsed);
    }
    resumeTimer() {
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
    clearTimer() {
        if (this.closeTimerId) {
            clearTimeout(this.closeTimerId);
            this.closeTimerId = null;
        }
    }
    effectiveDuration(duration) {
        const { maxDuration } = this.options;
        return maxDuration > 0 ? Math.min(duration, maxDuration) : duration;
    }
    removeMessage(el, animate, reason) {
        const finish = () => {
            this.unbindInteractions();
            utils.removeElement(el);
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
    animateRemoval(el) {
        const { removeClassName, prefix } = this.options;
        if (removeClassName.length === 0) {
            return Promise.resolve();
        }
        return new Promise((resolve) => {
            handleAnimationNode(el, removeClassName, prefix, [...utilAnimationRemoveClassNames], () => resolve());
        });
    }
    emitShow() {
        if (this.shown) {
            return;
        }
        this.shown = true;
        this.options.onShow?.({
            type: this.options.type,
            content: this.options.content,
        });
    }
    emitClose(reason) {
        if (this.closed) {
            return;
        }
        this.closed = true;
        const info = {
            type: this.options.type,
            content: this.options.content,
            reason,
        };
        this.options.onClose?.(info);
    }
    updateInstances() {
        this.instances = utils.$$(`.${this.options.prefix}message`, this.container);
        if (this.instances.length > 0) {
            this.setTop(this.instances);
        }
    }
    enforceMaxCount() {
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
            const oldest = removable.shift();
            void oldest.dispose("maxCount", false);
        }
    }
    dispose(reason, animate) {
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
    cssVarName(name) {
        return `--${this.options.prefix}message-${name}`;
    }
    register() {
        const list = Message.getList(this.container);
        if (!list.includes(this)) {
            list.push(this);
        }
    }
    unregister() {
        const list = Message.getList(this.container);
        const index = list.indexOf(this);
        if (index >= 0) {
            list.splice(index, 1);
        }
    }
    static getList(container) {
        let list = Message.registry.get(container);
        if (!list) {
            list = [];
            Message.registry.set(container, list);
        }
        return list;
    }
}

const ewMessage = ((options = {}) => new Message(options));
ewMessage.Message = Message;
ewMessage.ewMessageEnumType = ewMessageEnumType;
ewMessage.clearAll = (container) => Message.clearAll(container);
const { hasOwn, isObject } = util;
for (let key in typeMap) {
    ewMessage[key] = (option) => {
        const messageOption = normalizeOptions(option);
        // 是否输出由 logger 内部的 isDev 判断
        if (isObject(option) && hasOwn(option, 'type')) ;
        return new Message({ ...messageOption, type: key });
    };
}

module.exports = ewMessage;
