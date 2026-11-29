import { Message } from './core/core';
import * as util from './utils/util';
import { ewMessageOption } from './const/options';
import { ewMessageEnumType } from './const/enum';
type ewMessageFunction = {
    (options?: ewMessageOption | string): Message;
    util: typeof util;
    Message: typeof Message;
    ewMessageEnumType: typeof ewMessageEnumType;
    clearAll: (container?: string | HTMLElement) => Promise<void>;
} & {
    [key in ewMessageEnumType]: (option: ewMessageOption | string) => Message;
};
declare const ewMessage: ewMessageFunction;
export { Message, ewMessageEnumType };
export type { ewMessageOption, ewMessageResolvedOption, ewMessageInfo, ewMessageCloseInfo, ewMessageCloseReason, ewMessageContent, ewMessagePosition } from './const/options';
export type { ewMessageType } from './const/config';
export default ewMessage;
