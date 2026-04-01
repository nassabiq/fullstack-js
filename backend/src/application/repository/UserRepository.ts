import {Pool} from "pg";
import {IUserRepository} from "./IUserRepository";
import {User, CreateUserProps} from "../dto/user/UserDTO";

type UserRow = {
	id: string;
	email: string;
	name: string;
	created_at: Date | string;
	updated_at: Date | string;
};

export class UserRepository implements IUserRepository {
	private static readonly USER_SELECT_COLUMNS = "id, email, name, created_at, updated_at";

	constructor(private readonly pool: Pool) {}

	async findById(id: string): Promise<User | null> {
		const result = await this.pool.query<UserRow>(`SELECT ${UserRepository.USER_SELECT_COLUMNS} FROM users WHERE id = $1`, [id]);
		return this.mapUser(result.rows);
	}

	async findByEmail(email: string): Promise<User | null> {
		const result = await this.pool.query<UserRow>(`SELECT ${UserRepository.USER_SELECT_COLUMNS} FROM users WHERE email = $1`, [email]);
		return this.mapUser(result.rows);
	}

	async create(props: CreateUserProps): Promise<User> {
		const result = await this.pool.query<UserRow>(
			`INSERT INTO users (email, password_hash, name, created_at, updated_at)
        VALUES ($1, $2, $3, NOW(), NOW())
        RETURNING ${UserRepository.USER_SELECT_COLUMNS}`,
			[props.email, props.passwordHash, props.name],
		);

		return this.getFirstRow(result.rows, "Failed to create user");
	}

	async update(id: string, props: Partial<CreateUserProps>): Promise<User> {
		const updates: string[] = [];
		const values: string[] = [];

		if (props.email !== undefined) {
			values.push(props.email);
			updates.push(`email = $${values.length}`);
		}
		if (props.name !== undefined) {
			values.push(props.name);
			updates.push(`name = $${values.length}`);
		}
		if (props.passwordHash !== undefined) {
			values.push(props.passwordHash);
			updates.push(`password_hash = $${values.length}`);
		}

		if (updates.length === 0) {
			const existingUser = await this.findById(id);
			if (!existingUser) {
				throw new Error("User not found");
			}
			return existingUser;
		}

		const idParamIndex = values.length + 1;
		const result = await this.pool.query<UserRow>(
			`UPDATE users
        SET ${updates.join(", ")}, updated_at = NOW()
        WHERE id = $${idParamIndex}
          RETURNING ${UserRepository.USER_SELECT_COLUMNS}`,
			[...values, id],
		);

		return this.getFirstRow(result.rows, "User not found");
	}

	async delete(id: string): Promise<void> {
		await this.pool.query("DELETE FROM users WHERE id = $1", [id]);
	}

	async close(): Promise<void> {
		await this.pool.end();
	}

	private mapUser(rows: UserRow[]): User | null {
		const row = rows[0];
		return row ? this.composeUser(row) : null;
	}

	private getFirstRow(rows: UserRow[], errorMessage: string): User {
		const user = this.mapUser(rows);
		if (!user) {
			throw new Error(errorMessage);
		}
		return user;
	}

	private composeUser(row: UserRow): User {
		return {
			id: row.id,
			email: row.email,
			name: row.name,
			createdAt: new Date(row.created_at),
			updatedAt: new Date(row.updated_at),
		};
	}
}
