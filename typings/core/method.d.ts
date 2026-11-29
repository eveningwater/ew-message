import { ewMessageEnumType } from "../const/enum";
import { ewMessageOption, ewMessagePosition, ewMessageResolvedOption } from "../const/options";
export declare const isMessageType: (type: unknown) => type is ewMessageEnumType;
export declare const isMessagePosition: (position: unknown) => position is ewMessagePosition;
export declare const normalizeOptions: (option: string | ewMessageOption | unknown) => ewMessageResolvedOption;
export declare const getOffsetTop: (top?: string | number) => string;
export declare const handleAnimationNode: (el: HTMLElement, classNameList: string[], stylePrefix: string, existClassNames: readonly string[], callback: (v: string[]) => void) => void;
export declare const checkContainer: (el?: string | HTMLElement) => HTMLElement;
