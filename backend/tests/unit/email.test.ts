import { sendEmail, sendVerificationEmail, sendResetPasswordEmail, createEmailTransporter } from '../../src/infrastructure/email/EmailService';

// Mock nodemailer
jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({
    verify: jest.fn().mockResolvedValue(true),
    sendMail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' }),
  })),
}));

// Mock config
jest.mock('../../src/config', () => ({
  config: {
    NODE_ENV: 'test',
    EMAIL_HOST: 'localhost',
    EMAIL_PORT: 1025,
    EMAIL_FROM: 'test@test.com',
  },
}));

// Mock logger
jest.mock('../../src/shared/utils/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  },
}));

describe('EmailService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('sendEmail', () => {
    it('should send email successfully', async () => {
      const result = await sendEmail('test@example.com', 'Test Subject', '<p>Test body</p>');
      
      expect(result).toHaveProperty('messageId');
      expect(result.messageId).toBe('test-message-id');
    });
  });

  describe('sendVerificationEmail', () => {
    it('should send verification email with correct params', async () => {
      const result = await sendVerificationEmail(
        'user@example.com', 
        'Test User', 
        'http://localhost:3000/verify?token=abc123'
      );

      expect(result).toHaveProperty('messageId');
    });
  });

  describe('sendResetPasswordEmail', () => {
    it('should send reset password email with correct params', async () => {
      const result = await sendResetPasswordEmail(
        'user@example.com',
        'Test User',
        'http://localhost:3000/reset?token=xyz789'
      );

      expect(result).toHaveProperty('messageId');
    });
  });

  describe('createEmailTransporter', () => {
    it('should create transporter in development mode', async () => {
      const transporter = await createEmailTransporter();
      expect(transporter).toBeDefined();
    });
  });
});
