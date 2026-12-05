/*!
 * ewMeassage.js v0.1.13
 * (c) 2023-2026 eveningwater 
 * Released under the MIT License.
 */
(function (global, factory) {
    typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory() :
    typeof define === 'function' && define.amd ? define(factory) :
    (global = typeof globalThis !== 'undefined' ? globalThis : global || self, global.ewMessage = factory());
})(this, (function () { 'use strict';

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
    const MESSAGE_TYPE_WARNING = `${MESSAGE_WARNING_PREFIX}Message type need not to pass!`;
    const MESSAGE_CONTENT_PARAM_WARNING = `${MESSAGE_WARNING_PREFIX}Message need a value as content ,that is "content" property,otherwise Message will use the default content,that is empty string!`;
    const MESSAGE_REMOVE_CLASSNAME_WARNING = `${MESSAGE_WARNING_PREFIX}RemoveClassName needs to be a string array`;
    const MESSAGE_STAERT_CLASSNAME_WARNING = `${MESSAGE_WARNING_PREFIX}startClassName needs to be a string array`;
    const MESSAGE_TYPE_INVALID_WARNING = `${MESSAGE_WARNING_PREFIX}Unknown message type, fallback to "info".`;
    const MESSAGE_POSITION_INVALID_WARNING = `${MESSAGE_WARNING_PREFIX}Unknown position, fallback to "top".`;
    const MESSAGE_DURATION_INVALID_WARNING = `${MESSAGE_WARNING_PREFIX}Duration needs to be a positive number.`;
    const MESSAGE_DOCUMENT_WARNING = `${MESSAGE_WARNING_PREFIX}document is not available in the current environment.`;

    /*!
     * @ew-color-picker/utils
     * (c) 2024-2026 eveningwater(854806732@qq.com)
     * Released under the MIT License.
     */
    /******************************************************************************
    Copyright (c) Microsoft Corporation.

    Permission to use, copy, modify, and/or distribute this software for any
    purpose with or without fee is hereby granted.

    THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
    REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
    AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
    INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
    LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
    OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
    PERFORMANCE OF THIS SOFTWARE.
    ***************************************************************************** */
    /* global Reflect, Promise, SuppressedError, Symbol, Iterator */


    var __assign = function() {
        __assign = Object.assign || function __assign(t) {
            for (var s, i = 1, n = arguments.length; i < n; i++) {
                s = arguments[i];
                for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p)) t[p] = s[p];
            }
            return t;
        };
        return __assign.apply(this, arguments);
    };

    function __spreadArray(to, from, pack) {
        if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
            if (ar || !(i in from)) {
                if (!ar) ar = Array.prototype.slice.call(from, 0, i);
                ar[i] = from[i];
            }
        }
        return to.concat(ar || Array.prototype.slice.call(from));
    }

    typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
        var e = new Error(message);
        return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
    };

    var isBrowser = typeof window !== 'undefined';
    // 运行期同时校验 window 与 document：SSR / 测试环境可能只移除了 document
    var canUseDOM = function () {
        return typeof window !== 'undefined' && typeof document !== 'undefined';
    };
    // 判断是否处于开发环境
    // - UMD 产物：构建期把 true 折叠成常量，直接返回该常量
    // - ESM 产物：不注入 true，由宿主打包器替换 "development" 后在运行期判断
    // - 直接消费源码（true、process 都缺失）：按开发环境处理
    var isDev$1 = function () {
        {
            return !!true;
        }
    };
    var ua = isBrowser && navigator.userAgent.toLowerCase();
    ua && ua.match(/(iPhone|iPod|Android|ios)/i);

    var assertLists = ['warn', 'error', 'log'];
    // 样式配置
    var STYLES = {
        log: {
            icon: '📝',
            color: '#4CAF50',
            bgColor: '#E8F5E8',
            borderColor: '#4CAF50'
        },
        warn: {
            icon: '⚠️',
            color: '#FF9800',
            bgColor: '#FFF3E0',
            borderColor: '#FF9800'
        },
        error: {
            icon: '❌',
            color: '#F44336',
            bgColor: '#FFEBEE',
            borderColor: '#F44336'
        }
    };
    // 样式内容
    var styleCss = function (type) {
        var style = STYLES[type];
        return "color: ".concat(style.color, "; background: ").concat(style.bgColor, "; padding: 2px 6px; border-radius: 4px; border-left: 3px solid ").concat(style.borderColor, "; font-weight: bold;");
    };
    // 拼接带样式的日志参数，head 为图标、前缀、时间戳等头部内容
    var formatArgs = function (type, head, args) {
        // 检查第一个参数是否已经包含 %c（表示已经有自定义样式）
        var firstArg = args[0];
        var hasCustomStyle = isString(firstArg) && firstArg.includes('%c');
        if (hasCustomStyle) {
            // 如果已经有自定义样式，只添加头部，不添加我们的样式
            return __spreadArray(["".concat(head, " ").concat(firstArg)], args.slice(1), true);
        }
        else {
            // 否则使用我们的默认样式
            return __spreadArray(["%c".concat(head), styleCss(type)], args, true);
        }
    };
    // 格式化消息
    var formatMessage = function (type) {
        var args = [];
        for (var _i = 1; _i < arguments.length; _i++) {
            args[_i - 1] = arguments[_i];
        }
        var head = "".concat(STYLES[type].icon, " [ewColorPicker ").concat(type.toUpperCase(), "] ").concat(new Date().toLocaleTimeString());
        return formatArgs(type, head, args);
    };
    var noop = function () { };
    var assertObj = {
        log: noop,
        warn: noop,
        error: noop
    };
    // 为每个方法添加样式，只在开发环境中启用
    assertLists.forEach(function (key) {
        assertObj[key] = function () {
            var v = [];
            for (var _i = 0; _i < arguments.length; _i++) {
                v[_i] = arguments[_i];
            }
            if (isDev$1()) {
                var formattedArgs = formatMessage.apply(void 0, __spreadArray([key], v, false));
                console[key].apply(console, formattedArgs);
            }
        };
    });
    var warn$1 = assertObj.warn;
    // 创建带图标与颜色的日志方法，前缀可定制，便于其他库复用同一套日志样式
    var createConsoleLogger = function (options) {
        if (options === void 0) { options = {}; }
        var prefix = options.prefix, _a = options.timestamp, timestamp = _a === void 0 ? true : _a, _b = options.dev, dev = _b === void 0 ? true : _b;
        var logger = {};
        assertLists.forEach(function (key) {
            logger[key] = function () {
                var v = [];
                for (var _i = 0; _i < arguments.length; _i++) {
                    v[_i] = arguments[_i];
                }
                // 使用 isDev() 兼容直接消费源码、true 未定义的环境
                if (dev && !isDev$1()) {
                    return;
                }
                var head = [
                    STYLES[key].icon,
                    prefix ? "[".concat(prefix, "]") : '',
                    key.toUpperCase(),
                    timestamp ? new Date().toLocaleTimeString() : ''
                ]
                    .filter(Boolean)
                    .join(' ');
                console[key].apply(console, formatArgs(key, head, v));
            };
        });
        return logger;
    };

    var _toString = Object.prototype.toString;
    var _hasOwn = Object.prototype.hasOwnProperty;

    // 基础类型守卫函数
    var isNull = function (v) { return v === null; };
    var isUndefined = function (v) { return typeof v === 'undefined'; };
    var isString = function (v) { return typeof v === 'string'; };
    var isNumber = function (v) { return typeof v === 'number'; };
    // 排除 NaN 的数值判断，用于需要参与运算的场景
    var isValidNumber = function (v) {
        return typeof v === 'number' && !Number.isNaN(v);
    };
    var isFunction = function (v) { return typeof v === 'function'; };
    // 对象类型守卫函数
    var isShallowObject = function (v) {
        return typeof v === 'object' && !isNull(v);
    };
    var isArray = function (v) {
        return _toString.call(v).slice(8, -1).toLowerCase() === 'array';
    };
    function toArray(v) {
        if (!isShallowObject(v)) {
            return v;
        }
        return Array.from(v);
    }
    /**
     * 判断对象自身是否拥有某个属性
     * @param v 目标对象
     * @param prop 属性名
     * @returns
     */
    var hasOwn$1 = function (v, prop) {
        return _hasOwn.call(v, prop);
    };
    /**
     * 把值包装成数组（数组原样返回）
     * @param v 任意值
     * @returns
     */
    var wrapperArrayValue = function (v) { return (isArray(v) ? v : [v]); };

    var create = function (tag) { return document.createElement(tag); };
    var createByTemplate = function (temp) {
        return document
            .createRange()
            .createContextualFragment(temp);
    };
    var hasClass = function (el, className) {
        var reg = new RegExp("(^|\\s)" + className + "(\\s|$)");
        return reg.test(el.className);
    };
    var addClass = function (el, className) {
        var classNames = normalizeClassName(className);
        for (var _i = 0, classNames_1 = classNames; _i < classNames_1.length; _i++) {
            var cls = classNames_1[_i];
            if (cls && !hasClass(el, cls)) {
                var newClass = el.className.split(" ").filter(Boolean);
                newClass.push(cls);
                el.className = newClass.join(" ");
            }
        }
    };
    var removeClass = function (el, className) {
        var classNames = normalizeClassName(className).filter(function (cls) { return hasClass(el, cls); });
        if (classNames.length === 0) {
            return;
        }
        var reg = new RegExp("(^|\\s)(" + classNames.join("|") + ")(\\s|$)", "g");
        el.className = el.className.replace(reg, " ").replace(/\s+/g, " ").trim();
    };
    var isHTMLElement = function (el) {
        return typeof HTMLElement !== "undefined" && el instanceof HTMLElement;
    };
    var isDom = function (el) {
        // SSR 环境下没有 window/HTMLElement，直接返回 false
        if (!canUseDOM()) {
            return false;
        }
        if (!el) {
            return false;
        }
        // 逐个判断构造函数是否存在：部分 Node/SSR 环境有 window 但没有
        // HTMLCollection / NodeList 等 DOM 构造函数，直接 instanceof 会抛 ReferenceError
        if (isHTMLElement(el)) {
            return true;
        }
        if (typeof HTMLCollection !== "undefined" && el instanceof HTMLCollection) {
            return true;
        }
        if (typeof NodeList !== "undefined" && el instanceof NodeList) {
            return true;
        }
        return typeof el === "object" && el.nodeType === 1;
    };
    var isNode = function (v) {
        return typeof Node !== "undefined" && v instanceof Node;
    };
    var baseSetStyle = function (el, property, value) {
        var prop = property.startsWith('--') ? property : property.replace(/([A-Z])/g, '-$1').toLowerCase();
        el.style.setProperty(prop, value);
    };
    var setStyle = function (el, style, value) {
        if (style === void 0) { style = {}; }
        if (isString(style) && !isUndefined(value)) {
            var finalValue = isNumber(value) ? "".concat(value, "px") : value;
            baseSetStyle(el, style, finalValue);
        }
        else if (Array.isArray(style)) {
            style.forEach(function (_a) {
                var prop = _a.prop, value = _a.value;
                baseSetStyle(el, prop, value);
            });
        }
        else {
            // 处理CSS变量和普通样式
            for (var _i = 0, _a = Object.entries(style); _i < _a.length; _i++) {
                var _b = _a[_i], key = _b[0], value_1 = _b[1];
                baseSetStyle(el, key, value_1);
            }
        }
    };
    var setAttr = function (el, values) {
        if (!isShallowObject(values)) {
            return;
        }
        for (var _i = 0, _a = Object.entries(values); _i < _a.length; _i++) {
            var _b = _a[_i], key = _b[0], value = _b[1];
            el.setAttribute(key, "".concat(value));
        }
    };
    // 归一化 className 选项：字符串或数组统一成类名列表
    var normalizeClassName = function (className) {
        if (!className)
            return [];
        return (isArray(className) ? className : [className]).filter(Boolean);
    };
    var $ = function (selector, el) {
        if (el === void 0) { el = document; }
        return el.querySelector(selector);
    };
    var $$ = function (selector, el) {
        if (el === void 0) { el = document; }
        return el.querySelectorAll(selector);
    };
    var removeElement = function (el) {
        var _a;
        if (el === null || el === void 0 ? void 0 : el.parentElement) {
            (_a = el === null || el === void 0 ? void 0 : el.parentElement) === null || _a === void 0 ? void 0 : _a.removeChild(el);
        }
        else {
            el === null || el === void 0 ? void 0 : el.remove();
        }
    };
    // 是否可以通过父节点移除该元素
    var isRemoveNode = function (el) {
        return isDom(el) &&
            isDom(el.parentElement) &&
            isFunction(el.parentElement.removeChild);
    };
    var checkContainer$1 = function (el, logger) {
        var _a;
        if (isString(el)) {
            var element = $(el);
            if (!element) {
                ((_a = logger === null || logger === void 0 ? void 0 : logger.warn) !== null && _a !== void 0 ? _a : warn$1)("Cannot find element with selector: ".concat(el));
                return document.body;
            }
            return element;
        }
        if (isHTMLElement(el)) {
            return el;
        }
        return document.body;
    };
    var on = function (el, type, fn, options) {
        // 元素、事件名、回调缺失时直接忽略，避免抛错
        if (!el || !type || !fn) {
            return;
        }
        // 传入选项对象时原样转发 signal / once / capture，仅对 passive 做显式默认
        if (isShallowObject(options)) {
            el.addEventListener(type, fn, __assign({ passive: false }, options));
            return;
        }
        el.addEventListener(type, fn, { passive: false, capture: !!options });
    };
    var off = function (el, type, fn, options) {
        if (!el || !type || !fn) {
            return;
        }
        // removeEventListener 只关心 capture，布尔值与选项对象都原样转发
        el.removeEventListener(type, fn, options);
    };

    var ApplyOrder;
    (function (ApplyOrder) {
        ApplyOrder["Pre"] = "pre";
        ApplyOrder["Post"] = "post";
    })(ApplyOrder || (ApplyOrder = {}));

    // 包内 isShallowObject 与这里的 isObject 语义一致（含数组、排除 null），仅补上泛型守卫
    const isObject$1 = (v) => isShallowObject(v);
    // 包内 isDev 在构建期就被折叠成了固定值（esm 恒 true、min 恒 false），
    // 这里保留运行时读取，跟随 ewMessage 自身的构建替换
    const isDev = () => !!true;

    var util = /*#__PURE__*/Object.freeze({
        __proto__: null,
        isObject: isObject$1,
        isDev: isDev,
        $$: $$,
        addClass: addClass,
        checkContainer: checkContainer$1,
        create: create,
        createElement: createByTemplate,
        hasClass: hasClass,
        hasOwn: hasOwn$1,
        isArray: isArray,
        isFunction: isFunction,
        isNodeContent: isNode,
        isRemoveNode: isRemoveNode,
        isString: isString,
        isNumber: isValidNumber,
        off: off,
        on: on,
        removeClass: removeClass,
        removeNode: removeElement,
        setAttr: setAttr,
        setStyle: setStyle,
        toArray: toArray,
        wrapperArrayValue: wrapperArrayValue
    });

    // 复用 @ew-color-picker/utils 的样式日志（图标、颜色、时间戳），不带品牌前缀；
    // 包内的 dev 判断会被构建期折叠，这里传 false 关掉，是否输出统一由 ewMessage 的 isDev() 控制
    const { warn: styledWarn } = createConsoleLogger({ dev: false });
    const warn = (message) => {
        {
            styledWarn(message);
        }
    };

    const CSS_LENGTH_REGEXP = /^-?(?:\d+|\d*\.\d+)(px|%|rem|em|vh|vw|vmin|vmax|ex|ch)$/;
    const NUMBER_REGEXP = /^-?(?:\d+|\d*\.\d+)$/;
    const ANIMATION_FALLBACK_DURATION = 350;
    const isMessageType = (type) => isString(type) && messageTypeList.includes(type);
    const isMessagePosition = (position) => isString(position) && messagePositionList.includes(position);
    const normalizeOptions = (option) => {
        const optionObject = isObject$1(option) ? option : {};
        const explicitDuration = hasOwn$1(optionObject, "duration");
        const result = {
            ...defaultMessageOption,
            removeClassName: [...defaultMessageOption.removeClassName],
            startClassName: [...defaultMessageOption.startClassName]
        };
        if (isString(option)) {
            result.content = option;
        }
        else if (isObject$1(option)) {
            Object.assign(result, option);
        }
        if (!isMessageType(result.type)) {
            warn(MESSAGE_TYPE_INVALID_WARNING);
            result.type = ewMessageEnumType.info;
        }
        if (!isString(result.content) && !isNode(result.content)) {
            warn(MESSAGE_CONTENT_PARAM_WARNING);
            result.content = "";
        }
        if (!isValidNumber(result.duration) || result.duration < 0) {
            if (explicitDuration) {
                warn(MESSAGE_DURATION_INVALID_WARNING);
            }
            result.duration = defaultMessageOption.duration;
        }
        if (!isArray(result.removeClassName)) {
            warn(MESSAGE_REMOVE_CLASSNAME_WARNING);
            result.removeClassName = [];
        }
        else {
            result.removeClassName = result.removeClassName.filter(isString);
        }
        if (!isArray(result.startClassName)) {
            warn(MESSAGE_STAERT_CLASSNAME_WARNING);
            result.startClassName = [];
        }
        else {
            result.startClassName = result.startClassName.filter(isString);
        }
        if (!isMessagePosition(result.position)) {
            if (result.position !== undefined) {
                warn(MESSAGE_POSITION_INVALID_WARNING);
            }
            result.position = defaultMessageOption.position;
        }
        result.offset = getOffsetTop(hasOwn$1(optionObject, "offset")
            ? optionObject.offset
            : hasOwn$1(optionObject, "top")
                ? optionObject.top
                : result.offset);
        result.center = !!result.center;
        result.html = !!result.html;
        result.showClose = !!result.showClose;
        result.showTypeIcon = !!result.showTypeIcon;
        result.clickToClose = !!result.clickToClose;
        result.pauseOnHover = !!result.pauseOnHover;
        result.gap = isValidNumber(result.gap) && result.gap >= 0 ? result.gap : defaultMessageOption.gap;
        result.maxCount =
            isValidNumber(result.maxCount) && result.maxCount >= 0
                ? Math.floor(result.maxCount)
                : defaultMessageOption.maxCount;
        result.zIndex = isValidNumber(result.zIndex) ? result.zIndex : defaultMessageOption.zIndex;
        result.maxDuration =
            isValidNumber(result.maxDuration) && result.maxDuration > 0
                ? result.maxDuration
                : defaultMessageOption.maxDuration;
        result.prefix =
            isString(result.prefix) && result.prefix.trim()
                ? result.prefix.trim()
                : defaultMessageOption.prefix;
        if (!result.prefix.endsWith("-")) {
            result.prefix += "-";
        }
        result.onShow = isFunction(result.onShow) ? result.onShow : undefined;
        result.onClose = isFunction(result.onClose) ? result.onClose : undefined;
        return result;
    };
    const getOffsetTop = (top) => {
        if (isValidNumber(top)) {
            return `${top}px`;
        }
        if (isString(top)) {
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
        finalClassNames.forEach((className) => addClass(el, className));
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
        on(el, "animationend", animationEndHandler);
        // 兜底：宿主主题覆盖或移除动画时，避免节点永远无法移除
        timer = setTimeout(finish, ANIMATION_FALLBACK_DURATION);
    };
    const checkContainer = (el) => {
        // 包内实现不处理 document 缺失的场景，SSR 下补一个更明确的错误
        if (typeof document === "undefined" || !document.body) {
            throw new Error(MESSAGE_DOCUMENT_WARNING);
        }
        return checkContainer$1(el, { warn });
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
            const element = create("div");
            this.el = element;
            this.paint(element);
            return {
                element,
                closeBtnEl: this.closeBtnEl,
            };
        }
        setTop(nodeList) {
            const nodes = toArray(nodeList);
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
                    setStyle(node, offsetVarName, finalOffset);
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
                    res.forEach((className) => removeClass(el, className));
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
                el.appendChild(typeIcon ? createByTemplate(typeIcon) : this.createTypeIcon());
            }
            el.appendChild(this.createContent());
            if (showClose) {
                this.createCloseButton(el);
            }
            this.bindInteractions(el);
        }
        applyBaseAttributes(el) {
            const { prefix, type, center, position, zIndex } = this.options;
            addClass(el, [`${prefix}message`, `${prefix}message-${type}`]);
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
        createContent() {
            const p = create("p");
            const { content, html } = this.options;
            if (isNode(content)) {
                p.appendChild(content);
            }
            else if (html) {
                p.appendChild(createByTemplate(content));
            }
            else {
                p.textContent = content;
            }
            return p;
        }
        createCloseButton(el) {
            const { prefix, closeIcon: customCloseIcon } = this.options;
            const closeBtn = create("i");
            this.closeBtnEl = closeBtn;
            addClass(closeBtn, `${prefix}message-close`);
            setAttr(closeBtn, { role: "button", tabindex: 0, "aria-label": "Close" });
            closeBtn.appendChild(customCloseIcon ? createByTemplate(customCloseIcon) : this.createCloseIcon());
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
            on(closeBtn, "click", this.closeHandler);
            on(closeBtn, "keydown", this.keydownHandler);
            el.appendChild(closeBtn);
        }
        createTypeIcon() {
            const { prefix, type } = this.options;
            const icon = create("i");
            addClass(icon, [`${prefix}message-icon`, `${prefix}message-${type}-icon`]);
            icon.setAttribute("aria-hidden", "true");
            return icon;
        }
        createCloseIcon() {
            const icon = create("i");
            addClass(icon, `${this.options.prefix}message-close-icon`);
            icon.setAttribute("aria-hidden", "true");
            return icon;
        }
        bindInteractions(el) {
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
        unbindInteractions() {
            if (this.closeBtnEl && this.closeHandler) {
                off(this.closeBtnEl, "click", this.closeHandler);
            }
            if (this.closeBtnEl && this.keydownHandler) {
                off(this.closeBtnEl, "keydown", this.keydownHandler);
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
                removeElement(el);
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
            this.instances = $$(`.${this.options.prefix}message`, this.container);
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
            if (isObject(option) && hasOwn(option, 'type')) {
                warn(MESSAGE_TYPE_WARNING);
            }
            return new Message({ ...messageOption, type: key });
        };
    }

    return ewMessage;

}));
