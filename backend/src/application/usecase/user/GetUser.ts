import {IUserRepository} from "../../repository/IUserRepository";
import {GetUserRequest, GetUserResponse} from "../../dto/user/GetUserDTO";
import {NotFoundError} from "../../../shared/errors/app-error";

export class GetUser {
	constructor(private userRepository: IUserRepository) {}

	async execute(dto: GetUserRequest): Promise<GetUserResponse> {
		const user = await this.userRepository.findById(dto.id);
		if (!user) {
			throw new NotFoundError("User");
		}
		return user;
	}
}
