import nodemailer, {Transporter} from "nodemailer";
import {config} from "../../config";
import {logger} from "../../shared/utils/logger";

let transporter: Transporter | null = null;

export const createEmailTransporter = async (): Promise<Transporter> => {
	const isDevelopment = config.NODE_ENV === "development";

	if (isDevelopment) {
		// Use MailDev for local development
		transporter = nodemailer.createTransport({
			host: config.EMAIL_HOST || "localhost",
			port: config.EMAIL_PORT || 1025,
			secure: false,
			ignoreTLS: true,
		});
		logger.info("Email: Using MailDev at localhost:1025");
	} else {
		// Production email provider (Resend, SendGrid, AWS SES, etc.)
		transporter = nodemailer.createTransport({
			host: config.EMAIL_HOST,
			port: config.EMAIL_PORT,
			secure: config.EMAIL_PORT === 465,
			auth: {
				user: config.EMAIL_USER,
				pass: config.EMAIL_PASSWORD,
			},
		});
		logger.info(`Email: Using ${config.EMAIL_HOST}`);
	}

	// Verify connection
	try {
		await transporter.verify();
		logger.info("Email: Connection verified");
	} catch (error) {
		logger.error({error}, "Email: Connection verification failed");
	}

	return transporter;
};

export const sendEmail = async (to: string, subject: string, html: string) => {
	if (!transporter) {
		await createEmailTransporter();
	}

	const result = await transporter!.sendMail({
		from: config.EMAIL_FROM || "noreply@localhost",
		to,
		subject,
		html,
	});

	logger.info({to, subject, messageId: result.messageId}, "Email sent");
	return result;
};

export const sendVerificationEmail = async (email: string, name: string, url: string) => {
	const subject = "Verify your email";
	const html = `
    <h1>Welcome to Our App!</h1>
    <p>Hi ${name},</p>
    <p>Please verify your email by clicking the link below:</p>
    <a href="${url}" style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
      Verify Email
    </a>
    <p>Or copy this link: ${url}</p>
    <p>This link expires in 24 hours.</p>
  `;

	return sendEmail(email, subject, html);
};

export const sendResetPasswordEmail = async (email: string, name: string, url: string) => {
	const subject = "Reset your password";
	const html = `
    <h1>Reset Password</h1>
    <p>Hi ${name},</p>
    <p>You requested to reset your password. Click the link below:</p>
    <a href="${url}" style="background: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
      Reset Password
    </a>
    <p>Or copy this link: ${url}</p>
    <p>This link expires in 1 hour.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `;

	return sendEmail(email, subject, html);
};
