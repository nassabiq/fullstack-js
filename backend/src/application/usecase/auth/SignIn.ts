import {IUserRepository} from "../../repository/IUserRepository";
import {SignInRequest, SignInResponse} from "../../dto/auth/SignInDTO";
import {AppError, UnauthorizedError} from "../../../shared/errors/app-error";

export class SignIn {
	constructor(private userRepository: IUserRepository) {}

	async execute(dto: SignInRequest): Promise<SignInResponse> {
		const user = await this.userRepository.findByEmail(dto.email);
		if (!user) {
			throw new UnauthorizedError("Invalid email or password");
		}

		// In production, verify password with bcrypt
		// For now, just return mock session
		return {
			user: {
				id: user.id,
				email: user.email,
				name: user.name,
			},
			session: {
				token: "mock-token-" + Date.now(),
				expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
			},
		};
	}
}
