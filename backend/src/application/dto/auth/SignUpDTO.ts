import {z} from "zod";

export const SignUpSchema = z.object({
	email: z.email("Invalid email format"),
	password: z.string().min(8, "Password must be at least 8 characters"),
	name: z.string().min(1, "Name is required"),
});

export type SignUpRequest = z.infer<typeof SignUpSchema>;

export const SignUpResponseSchema = z.object({
	id: z.string(),
	email: z.string(),
	name: z.string(),
	createdAt: z.date(),
});

export type SignUpResponse = z.infer<typeof SignUpResponseSchema>;
