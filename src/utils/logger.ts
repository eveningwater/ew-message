import { createConsoleLogger } from "@ew-color-picker/utils";
import { isDev } from "./util";

export type ewMessageLogLevel = "warn" | "error";

export type ewMessageLogHandler = (
  message: string,
  level: ewMessageLogLevel
) => void;

// 复用 @ew-color-picker/utils 的样式日志（图标、颜色、时间戳），不带品牌前缀；
// dev 传 false，是否输出由 ewMessage 自己的 isDev() 控制
const styledLogger = createConsoleLogger({ dev: false });

const defaultLogHandler: ewMessageLogHandler = (message, level) =>
  styledLogger[level](message);

let logHandler: ewMessageLogHandler = defaultLogHandler;

// 预留：可替换为自定义日志实现（例如上报或静默）
export const setLogHandler = (handler?: ewMessageLogHandler) => {
  logHandler = handler ?? defaultLogHandler;
};

const log = (message: string, level: ewMessageLogLevel) => {
  if (!isDev()) {
    return;
  }
  logHandler(message, level);
};

export const warn = (message: string) => log(message, "warn");

export const error = (message: string) => log(message, "error");
