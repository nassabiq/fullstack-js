import {z} from "zod";

export interface User {
	id: string;
	email: string;
	name: string;
	createdAt: Date;
	updatedAt: Date;
}

export const UserSchema = z.object({
	id: z.string(),
	email: z.string().email(),
	name: z.string().min(1),
	createdAt: z.date(),
	updatedAt: z.date(),
});

export type CreateUserProps = {
	email: string;
	passwordHash: string;
	name: string;
};
