interface LoggerOptions {
  type?: "pretty" | "plain";
  hideLogForProduction?: boolean;
}

export default class Logger {
  private static instance: Logger;
  private hideLog: boolean;
  private type: "pretty" | "plain";

  constructor(options: LoggerOptions = {}) {
    const { type = "pretty", hideLogForProduction = false } = options;
    this.type = type;
    this.hideLog = hideLogForProduction;
  }

  public static getInstance(options?: LoggerOptions): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger(options);
    }
    return Logger.instance;
  }

  private getFormattedTime(): string {
    const now = new Date();
    return now.toISOString();
  }

  private formatMessage(level: string, message: any, optionalParams: any[]) {
    const timestamp = this.getFormattedTime();
    const levelStyles = this.getLevelStyles(level);

    let logPosition = "";
    if (!this.hideLog) {
      logPosition = this.getLogPosition();
    }

    if (this.type === "pretty") {
      console.log(
        `%c[${timestamp}] [${level}]${logPosition}`,
        levelStyles,
        message,
        ...optionalParams
      );
    } else {
      console.log(
        `[${timestamp}] [${level}]${logPosition}`,
        message,
        ...optionalParams
      );
    }
  }

  private getLevelStyles(level: string): string {
    switch (level) {
      case "INFO":
        return "color: SteelBlue; font-weight: bold";
      case "WARN":
        return "color: GoldenRod; font-weight: bold";
      case "ERROR":
        return "color: Crimson; font-weight: bold";
      case "DEBUG":
        return "color: MediumPurple; font-weight: bold";
      case "LOG":
      default:
        return "color: DimGray; font-weight: bold";
    }
  }

  private getLogPosition(): string {
    try {
      const err = new Error();
      const stack = err.stack?.split("\n") || [];
      const callerStackLine = stack[4] || stack[3] || "";
      const matches = callerStackLine.match(/at\s+(.*)/);
      if (matches && matches[1]) {
        return ` [${matches[1]}]`;
      }
    } catch (e) {}
    return "";
  }

  public log(message: any, ...optionalParams: any[]) {
    this.formatMessage("LOG", message, optionalParams);
  }

  public info(message: any, ...optionalParams: any[]) {
    this.formatMessage("INFO", message, optionalParams);
  }

  public warn(message: any, ...optionalParams: any[]) {
    this.formatMessage("WARN", message, optionalParams);
  }

  public error(message: any, ...optionalParams: any[]) {
    this.formatMessage("ERROR", message, optionalParams);
  }

  public debug(message: any, ...optionalParams: any[]) {
    this.formatMessage("DEBUG", message, optionalParams);
  }
}

export const getLogger = (options?: LoggerOptions) => {
  return Logger.getInstance(options);
};
