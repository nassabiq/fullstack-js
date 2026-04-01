import {eventBus} from "./event-bus";
import {logger} from "../../shared/utils/logger";

// NATS Subjects for email events
export const EMAIL_SUBJECTS = {
	SEND_VERIFICATION: "email.send_verification",
	SEND_RESET_PASSWORD: "email.send_reset_password",
} as const;

export const publishVerificationEmail = async (email: string, name: string, url: string): Promise<void> => {
	try {
		await eventBus.publish(EMAIL_SUBJECTS.SEND_VERIFICATION, {email, name, url});
		logger.info({email, type: "verification"}, "Verification email event published");
	} catch (error) {
		logger.error({error, email}, "Failed to publish verification email event");
		throw error;
	}
};

export const publishResetPasswordEmail = async (email: string, name: string, url: string): Promise<void> => {
	try {
		await eventBus.publish(EMAIL_SUBJECTS.SEND_RESET_PASSWORD, {email, name, url});
		logger.info({email, type: "reset_password"}, "Reset password email event published");
	} catch (error) {
		logger.error({error, email}, "Failed to publish reset password email event");
		throw error;
	}
};
