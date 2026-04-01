import {Request, Response, NextFunction} from "express";
import {SignUp} from "../../application/usecase/auth/SignUp";
import {SignUpSchema} from "../../application/dto/auth/SignUpDTO";

export class AuthController {
	constructor(private signUpUseCase: SignUp) {}

	signUpHandler = async (req: Request, res: Response, next: NextFunction) => {
		try {
			const dto = SignUpSchema.parse(req.body);
			const result = await this.signUpUseCase.execute(dto);
			res.status(201).json(result);
		} catch (error) {
			next(error);
		}
	};
}
