import { ewMessageEnumType } from "./enum";
export type ewMessageContent = string | Node;
export type ewMessageTypeValue = `${ewMessageEnumType}`;
export type ewMessagePosition = "top" | "top-left" | "top-right" | "bottom" | "bottom-left" | "bottom-right";
export type ewMessageCloseReason = "timeout" | "manual" | "destroy" | "maxCount";
export interface ewMessageInfo {
    type: ewMessageEnumType;
    content: ewMessageContent;
}
export interface ewMessageCloseInfo extends ewMessageInfo {
    reason: ewMessageCloseReason;
}
export interface ewMessageOption {
    content?: ewMessageContent;
    center?: boolean;
    type?: ewMessageEnumType | ewMessageTypeValue;
    duration?: number;
    showClose?: boolean;
    showTypeIcon?: boolean;
    typeIcon?: string;
    closeIcon?: string;
    container?: string | HTMLElement;
    removeClassName?: string[];
    startClassName?: string[];
    top?: number | string;
    /** 是否将 content 作为 HTML 解析，默认 false */
    html?: boolean;
    /** 消息出现的位置 */
    position?: ewMessagePosition;
    /** 距离视口边缘的偏移量 */
    offset?: number | string;
    /** 相邻消息之间的间距，默认 10 */
    gap?: number;
    /** 同一容器内最多保留的消息数量，0 表示不限制 */
    maxCount?: number;
    /** 消息层级 */
    zIndex?: number;
    /** 自动关闭的最大时长，0 表示不限制 */
    maxDuration?: number;
    /** 点击消息关闭 */
    clickToClose?: boolean;
    /** 鼠标悬停时暂停倒计时 */
    pauseOnHover?: boolean;
    /** 类名与图标前缀，默认 ew- */
    prefix?: string;
    onShow?: (info: ewMessageInfo) => void;
    onClose?: (info: ewMessageCloseInfo) => void;
}
export type ewMessageResolvedOption = {
    content: ewMessageContent;
    center: boolean;
    type: ewMessageEnumType;
    duration: number;
    showClose: boolean;
    showTypeIcon: boolean;
    typeIcon?: string;
    closeIcon?: string;
    container?: string | HTMLElement;
    removeClassName: string[];
    startClassName: string[];
    top?: number | string;
    html: boolean;
    position: ewMessagePosition;
    offset: string;
    gap: number;
    maxCount: number;
    zIndex: number;
    maxDuration: number;
    clickToClose: boolean;
    pauseOnHover: boolean;
    prefix: string;
    onShow?: (info: ewMessageInfo) => void;
    onClose?: (info: ewMessageCloseInfo) => void;
};
