import { createConsoleLogger } from "@ew-color-picker/utils";
import { isDev } from "./util";

// 复用 @ew-color-picker/utils 的样式日志（图标、颜色、时间戳），不带品牌前缀；
// 包内的 dev 判断会被构建期折叠，这里传 false 关掉，是否输出统一由 ewMessage 的 isDev() 控制
const { warn: styledWarn } = createConsoleLogger({ dev: false });

export const warn = (message: string) => {
  if (isDev()) {
    styledWarn(message);
  }
};