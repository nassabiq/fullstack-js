import {z} from "zod";

export const SignInSchema = z.object({
	email: z.email("Invalid email format"),
	password: z.string().min(1, "Password is required"),
});

export type SignInRequest = z.infer<typeof SignInSchema>;

export const SignInResponseSchema = z.object({
	user: z.object({
		id: z.string(),
		email: z.string(),
		name: z.string(),
	}),
	session: z.object({
		token: z.string(),
		expiresAt: z.date(),
	}),
});

export type SignInResponse = z.infer<typeof SignInResponseSchema>;
