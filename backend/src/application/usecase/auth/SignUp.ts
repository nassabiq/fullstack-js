import {IUserRepository} from "../../repository/IUserRepository";
import {SignUpRequest, SignUpResponse, SignUpResponseSchema} from "../../dto/auth/SignUpDTO";
import {AppError, ConflictError} from "../../../shared/errors/app-error";

export class SignUp {
	constructor(private userRepository: IUserRepository) {}

	async execute(dto: SignUpRequest): Promise<SignUpResponse> {
		const existingUser = await this.userRepository.findByEmail(dto.email);
		if (existingUser) {
			throw new ConflictError("Email already registered");
		}

		const user = await this.userRepository.create({
			email: dto.email,
			passwordHash: dto.password,
			name: dto.name,
		});

		return SignUpResponseSchema.parse(user);
	}
}
