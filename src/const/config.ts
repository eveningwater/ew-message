import { ewMessageEnumType } from "./enum";
import { ewMessageResolvedOption } from "./options";

export type ewMessageType = {
  [prop in ewMessageEnumType]: string;
};

export const typeMap: ewMessageType = {
  success: ewMessageEnumType.success,
  info: ewMessageEnumType.info,
  warning: ewMessageEnumType.warning,
  error: ewMessageEnumType.error,
  loading: ewMessageEnumType.loading
};

export const messageTypeList = Object.values(ewMessageEnumType);

export const messagePositionList = [
  "top",
  "top-left",
  "top-right",
  "bottom",
  "bottom-left",
  "bottom-right"
] as const;

export const defaultMessageOption: Readonly<ewMessageResolvedOption> = Object.freeze({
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

export const utilAnimationRemoveClassNames = Object.freeze(['fadeOut', 'scaleUp']);
export const utilAnimationAddClassNames = Object.freeze(['fadeIn', 'scaleDown']);

export const baseTopUnit = 25;
