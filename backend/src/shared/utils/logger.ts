import {config} from "../../config";
import pino from "pino";

const isDevelopment = config.NODE_ENV === "development";

export const logger = pino({
	level: config.LOG_LEVEL,
	transport: isDevelopment
		? {
				target: "pino-pretty",
				options: {
					colorize: true,
					translateTime: "SYS:standart",
					ignore: "pid, hostname",
				},
			}
		: undefined,
	formatters: {
		level: (label: string) => {
			return {level: label};
		},
	},
	timestamp: pino.stdTimeFunctions.isoTime,
});

export const createChildLogger = (component: string) => {
	return logger.child({component});
};
