import {Request, Response, NextFunction} from "express";
import {GetUser} from "../../application/usecase/user/GetUser";
import {z} from "zod";

const GetUserParamsSchema = z.object({
	id: z.string(),
});

export class UserController {
	constructor(private getUser: GetUser) {}

	getUserHandler = async (req: Request, res: Response, next: NextFunction) => {
		try {
			const {id} = GetUserParamsSchema.parse(req.params);
			const result = await this.getUser.execute({id});
			res.json(result);
		} catch (error) {
			next(error);
		}
	};
}
