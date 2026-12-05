import { baseTopUnit, defaultMessageOption, messagePositionList, messageTypeList } from "../const/config";
import { ewMessageEnumType } from "../const/enum";
import {
  ewMessageOption,
  ewMessagePosition,
  ewMessageResolvedOption
} from "../const/options";
import {
  MESSAGE_CONTENT_PARAM_WARNING,
  MESSAGE_DOCUMENT_WARNING,
  MESSAGE_DURATION_INVALID_WARNING,
  MESSAGE_POSITION_INVALID_WARNING,
  MESSAGE_REMOVE_CLASSNAME_WARNING,
  MESSAGE_STAERT_CLASSNAME_WARNING,
  MESSAGE_TYPE_INVALID_WARNING
} from "../const/warn";
import {
  addClass,
  checkContainer as utilsCheckContainer,
  hasOwn,
  isArray,
  isFunction,
  isNodeContent,
  isNumber,
  isObject,
  isString,
  on
} from "../utils/util";
import { warn } from "../utils/logger";

const CSS_LENGTH_REGEXP = /^-?(?:\d+|\d*\.\d+)(px|%|rem|em|vh|vw|vmin|vmax|ex|ch)$/;
const NUMBER_REGEXP = /^-?(?:\d+|\d*\.\d+)$/;
const ANIMATION_FALLBACK_DURATION = 350;

export const isMessageType = (type: unknown): type is ewMessageEnumType =>
  isString(type) && messageTypeList.includes(type as ewMessageEnumType);

export const isMessagePosition = (position: unknown): position is ewMessagePosition =>
  isString(position) && (messagePositionList as readonly string[]).includes(position);

export const normalizeOptions = (
  option: string | ewMessageOption | unknown
): ewMessageResolvedOption => {
  const optionObject = isObject(option) ? (option as ewMessageOption) : {};
  const explicitDuration = hasOwn(optionObject, "duration");

  const result: ewMessageResolvedOption = {
    ...defaultMessageOption,
    removeClassName: [...defaultMessageOption.removeClassName],
    startClassName: [...defaultMessageOption.startClassName]
  };

  if (isString(option)) {
    result.content = option;
  } else if (isObject(option)) {
    Object.assign(result, option);
  }

  if (!isMessageType(result.type)) {
    warn(MESSAGE_TYPE_INVALID_WARNING);
    result.type = ewMessageEnumType.info;
  }

  if (!isString(result.content) && !isNodeContent(result.content)) {
    warn(MESSAGE_CONTENT_PARAM_WARNING);
    result.content = "";
  }

  if (!isNumber(result.duration) || result.duration < 0) {
    if (explicitDuration) {
      warn(MESSAGE_DURATION_INVALID_WARNING);
    }
    result.duration = defaultMessageOption.duration;
  }

  if (!isArray(result.removeClassName)) {
    warn(MESSAGE_REMOVE_CLASSNAME_WARNING);
    result.removeClassName = [];
  } else {
    result.removeClassName = result.removeClassName.filter(isString);
  }

  if (!isArray(result.startClassName)) {
    warn(MESSAGE_STAERT_CLASSNAME_WARNING);
    result.startClassName = [];
  } else {
    result.startClassName = result.startClassName.filter(isString);
  }

  if (!isMessagePosition(result.position)) {
    if (result.position !== undefined) {
      warn(MESSAGE_POSITION_INVALID_WARNING);
    }
    result.position = defaultMessageOption.position;
  }

  result.offset = getOffsetTop(
    hasOwn(optionObject, "offset")
      ? optionObject.offset
      : hasOwn(optionObject, "top")
        ? optionObject.top
        : result.offset
  );
  result.center = !!result.center;
  result.html = !!result.html;
  result.showClose = !!result.showClose;
  result.showTypeIcon = !!result.showTypeIcon;
  result.clickToClose = !!result.clickToClose;
  result.pauseOnHover = !!result.pauseOnHover;
  result.gap = isNumber(result.gap) && result.gap >= 0 ? result.gap : defaultMessageOption.gap;
  result.maxCount =
    isNumber(result.maxCount) && result.maxCount >= 0
      ? Math.floor(result.maxCount)
      : defaultMessageOption.maxCount;
  result.zIndex = isNumber(result.zIndex) ? result.zIndex : defaultMessageOption.zIndex;
  result.maxDuration =
    isNumber(result.maxDuration) && result.maxDuration > 0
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

export const getOffsetTop = (top?: string | number): string => {
  if (isNumber(top)) {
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

export const handleAnimationNode = (
  el: HTMLElement,
  classNameList: string[],
  stylePrefix: string,
  existClassNames: readonly string[],
  callback: (v: string[]) => void
) => {
  const finalClassNames: string[] = [];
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
  let timer: ReturnType<typeof setTimeout> | null = null;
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

export const checkContainer = (el?: string | HTMLElement): HTMLElement => {
  // 包内实现不处理 document 缺失的场景，SSR 下补一个更明确的错误
  if (typeof document === "undefined" || !document.body) {
    throw new Error(MESSAGE_DOCUMENT_WARNING);
  }
  return utilsCheckContainer(el, { warn });
};
