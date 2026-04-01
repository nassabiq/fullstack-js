import { eventBus } from './event-bus';
import { logger } from '../../shared/utils/logger';
import { sendVerificationEmail, sendResetPasswordEmail } from '../email/EmailService';
import { EMAIL_SUBJECTS } from './email-publisher';

export const startEmailSubscriber = async (): Promise<void> => {
	// Subscribe to verification email
	await eventBus.subscribe(EMAIL_SUBJECTS.SEND_VERIFICATION, async (data: unknown) => {
		const { email, name, url } = data as { email: string; name: string; url: string };
		logger.info({ email, type: 'verification' }, 'Processing verification email');
		await sendVerificationEmail(email, name, url);
	});

	// Subscribe to reset password email
	await eventBus.subscribe(EMAIL_SUBJECTS.SEND_RESET_PASSWORD, async (data: unknown) => {
		const { email, name, url } = data as { email: string; name: string; url: string };
		logger.info({ email, type: 'reset_password' }, 'Processing reset password email');
		await sendResetPasswordEmail(email, name, url);
	});

	logger.info('Email subscriber started');
};
