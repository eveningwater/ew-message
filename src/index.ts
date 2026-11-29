import { typeMap } from './const/config';
import { Message } from './core/core';
import { normalizeOptions } from './core/method';
import * as util from './utils/util';
import { MESSAGE_TYPE_WARNING } from './const/warn';
import { ewMessageOption } from './const/options';
import { ewMessageEnumType } from './const/enum';

const isDevMode = () => typeof __DEV__ !== 'undefined' && !!__DEV__;

type ewMessageFunction = {
  (options?: ewMessageOption | string): Message;
  util: typeof util;
  Message: typeof Message;
  ewMessageEnumType: typeof ewMessageEnumType;
  clearAll: (container?: string | HTMLElement) => Promise<void>;
} & {
  [key in ewMessageEnumType]: (option: ewMessageOption | string) => Message
};

const ewMessage = ((options: ewMessageOption | string = {}) =>
  new Message(options)) as ewMessageFunction;
ewMessage.util = util;
ewMessage.Message = Message;
ewMessage.ewMessageEnumType = ewMessageEnumType;
ewMessage.clearAll = (container?: string | HTMLElement) =>
  Message.clearAll(container);

const { hasOwn, isObject, warn } = util;
for (let key in typeMap) {
  ewMessage[key as ewMessageEnumType] = (option: ewMessageOption | string) => {
    const messageOption = normalizeOptions(option);
    if (
      isObject(option) &&
      hasOwn(option, 'type') &&
      isDevMode()
    ) {
      warn(MESSAGE_TYPE_WARNING);
    }
    return new Message({ ...messageOption, type: key as ewMessageEnumType });
  };
}

export { Message, ewMessageEnumType };
export type {
  ewMessageOption,
  ewMessageResolvedOption,
  ewMessageInfo,
  ewMessageCloseInfo,
  ewMessageCloseReason,
  ewMessageContent,
  ewMessagePosition
} from './const/options';
export type { ewMessageType } from './const/config';

// 需要显示声明ewMessage的类型，因为ts无法推断循环类型
export default ewMessage;
