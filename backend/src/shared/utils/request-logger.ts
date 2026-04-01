import {Request, Response, NextFunction} from "express";
import {v7 as uuid7} from "uuid";
import {logger} from "./logger";

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
	const requestId = (req.headers["x-request-id"] as string) || uuid7();
	const startTime = Date.now();

	req.requestId = requestId;

	res.on("finish", () => {
		const duration = Date.now() - startTime;
		logger.info(
			{
				requestId: requestId,
				method: req.method,
				url: req.url,
				status: res.statusCode,
				duration: duration,
			},
			"Request completed",
		);
	});

	next();
};

declare global {
	namespace Express {
		interface Request {
			requestId: string;
		}
	}
}
