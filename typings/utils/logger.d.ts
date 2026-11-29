export type ewMessageLogLevel = "warn" | "error";
export type ewMessageLogHandler = (message: string, level: ewMessageLogLevel) => void;
export declare const setLogHandler: (handler?: ewMessageLogHandler) => void;
export declare const warn: (message: string) => void;
export declare const error: (message: string) => void;
