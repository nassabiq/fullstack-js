import {z} from "zod";

export const GetUserSchema = z.object({
	id: z.string(),
});

export type GetUserRequest = z.infer<typeof GetUserSchema>;

export const GetUserResponseSchema = z.object({
	id: z.string(),
	email: z.string(),
	name: z.string(),
	createdAt: z.date(),
	updatedAt: z.date(),
});

export type GetUserResponse = z.infer<typeof GetUserResponseSchema>;
