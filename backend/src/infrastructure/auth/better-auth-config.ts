import {betterAuth} from "better-auth";
import {pool} from "../database/connection";
import {config} from "../../config";
import {publishVerificationEmail, publishResetPasswordEmail} from "../nats/email-publisher";

export const auth = betterAuth({
	database: pool,
	baseURL: config.NODE_ENV === "production" ? process.env.BETTER_AUTH_URL : `http://localhost:${config.SERVER_PORT}`,
	trustedOrigins: [config.CORS_ORIGIN],
	emailAndPassword: {
		enabled: true,
		requireEmailVerification: false,
		async sendVerificationEmail(params: {user: {email: string; name?: string}; url: string}) {
			const name = params.user.name || "User";
			await publishVerificationEmail(params.user.email, name, params.url);
		},
		async sendResetPassword(params: {user: {email: string; name?: string}; url: string}) {
			const name = params.user.name || "User";
			await publishResetPasswordEmail(params.user.email, name, params.url);
		},
	},
	session: {
		expiresIn: 60 * 60 * 24 * 7,
		updateAge: 60 * 60 * 24,
	},
	secret: config.JWT_SECRET,
});
