import {User, CreateUserProps} from "../dto/user/UserDTO";

export interface IUserRepository {
	findById(id: string): Promise<User | null>;
	findByEmail(email: string): Promise<User | null>;
	create(props: CreateUserProps): Promise<User>;
	update(id: string, props: Partial<CreateUserProps>): Promise<User>;
	delete(id: string): Promise<void>;
}
