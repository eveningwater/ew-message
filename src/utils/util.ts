export const isString = (v: unknown): v is string => typeof v === "string";
export const isNumber = (v: unknown): v is number => typeof v === "number" && !Number.isNaN(v);
export const isObject = <T extends object>(v: unknown): v is T => typeof v === "object" && !!v;
export const isArray = <T>(v: unknown): v is Array<T> => Array.isArray(v);
export const isFunction = (value: unknown): value is Function => typeof value === "function";
export const isDev = () => typeof __DEV__ !== "undefined" && !!__DEV__;
export const isNodeContent = (v: unknown): v is Node =>
  typeof Node !== "undefined" && v instanceof Node;
export const isDom = (el: unknown): el is HTMLElement | HTMLCollection | NodeList => {
  if (typeof window === "undefined") {
    return false;
  }
  return el instanceof HTMLElement ||
         el instanceof HTMLCollection ||
         el instanceof NodeList ||
         (typeof el === 'object' && el !== null &&
          'nodeType' in el && (el as any).nodeType === 1);
};
export const toArray = <T extends unknown>(v: ArrayLike<T>): Array<T> => Array.from(v);
export const hasOwn = <T extends object>(v: T, prop: string) => Object.prototype.hasOwnProperty.call(v, prop);
export const $$ = (v: string, el: Element | Document = document) =>
  el.querySelectorAll<HTMLElement>(v);
export const $ = (v: string, el: Element | Document = document) => el.querySelector<HTMLElement>(v);
export const create = (v: string) => document.createElement(v);
export const createElement = (temp: string) => document
  .createRange()
  .createContextualFragment(
    temp
  );

export const wrapperArrayValue = <T>(v: T) => (Array.isArray(v) ? v : [v]);
export const addClass = (v: string | string[], el: HTMLElement) => el.classList.add(...wrapperArrayValue(v));
export const hasClass = (v: string, el: HTMLElement) => el.classList.contains(v);
export const removeClass = (v: string | string[], el: HTMLElement) => el.classList.remove(...wrapperArrayValue(v));
export const on = (
  element: HTMLElement | Document | Element | Window,
  type: string,
  handler: EventListenerOrEventListenerObject,
  useCapture = false
) => {
  if (element && type && handler) {
    element.addEventListener(type, handler, useCapture);
  }
};
export const off = (
  element: HTMLElement | Document | Element | Window,
  type: string,
  handler: EventListenerOrEventListenerObject,
  useCapture = false
) => {
  if (element && type && handler) {
    element.removeEventListener(type, handler, useCapture);
  }
};
export const isRemoveNode = (item: HTMLElement) =>
  isDom(item) &&
  isDom(item.parentElement) &&
  isFunction(item.parentElement.removeChild);
export const removeNode = (item: HTMLElement) => {
  if (!item) {
    return;
  }
  if (isRemoveNode(item)) {
    item.parentElement?.removeChild(item);
  } else {
    item.remove();
  }
};

export * from './assert';