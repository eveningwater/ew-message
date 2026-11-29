import { ewMessageEnumType } from "./enum";
import { ewMessageResolvedOption } from "./options";
export type ewMessageType = {
    [prop in ewMessageEnumType]: string;
};
export declare const typeMap: ewMessageType;
export declare const messageTypeList: ewMessageEnumType[];
export declare const messagePositionList: readonly ["top", "top-left", "top-right", "bottom", "bottom-left", "bottom-right"];
export declare const defaultMessageOption: Readonly<ewMessageResolvedOption>;
export declare const utilAnimationRemoveClassNames: readonly string[];
export declare const utilAnimationAddClassNames: readonly string[];
export declare const baseTopUnit = 25;
