import { isShallowObject } from "@ew-color-picker/utils";

// 工具函数统一由 @ew-color-picker/utils 提供，这里只做导出名兼容
export {
  $,
  $$,
  addClass,
  create,
  createByTemplate as createElement,
  hasClass,
  hasOwn,
  isArray,
  isDom,
  isFunction,
  isNode as isNodeContent,
  isRemoveNode,
  isString,
  isValidNumber as isNumber,
  off,
  on,
  removeClass,
  removeElement as removeNode,
  toArray,
  wrapperArrayValue
} from "@ew-color-picker/utils";

// 包内 isShallowObject 与这里的 isObject 语义一致（含数组、排除 null），仅补上泛型守卫
export const isObject = <T extends object>(v: unknown): v is T =>
  isShallowObject(v);

// 包内 isDev 在构建期就把 __DEV__ 折叠成了固定值（esm 恒 true、min 恒 false），
// 这里保留运行时读取，跟随 ewMessage 自身的构建替换
export const isDev = () => typeof __DEV__ !== "undefined" && !!__DEV__;

export * from "./assert";
