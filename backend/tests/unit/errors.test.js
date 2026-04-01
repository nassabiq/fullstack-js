"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_error_1 = require("../../src/shared/errors/app-error");
describe('AppError', () => {
    it('should create error with default status code 500', () => {
        const error = new app_error_1.AppError('Internal error');
        expect(error.message).toBe('Internal error');
        expect(error.statusCode).toBe(500);
        expect(error.code).toBeUndefined();
    });
    it('should create error with custom status code', () => {
        const error = new app_error_1.AppError('Bad request', 400, 'BAD_REQUEST');
        expect(error.statusCode).toBe(400);
        expect(error.code).toBe('BAD_REQUEST');
    });
});
describe('NotFoundError', () => {
    it('should create 404 error', () => {
        const error = new app_error_1.NotFoundError('User');
        expect(error.message).toBe('User not found');
        expect(error.statusCode).toBe(404);
        expect(error.code).toBe('NOT_FOUND');
    });
});
describe('UnauthorizedError', () => {
    it('should create 401 error with default message', () => {
        const error = new app_error_1.UnauthorizedError();
        expect(error.message).toBe('Unauthorized');
        expect(error.statusCode).toBe(401);
    });
    it('should create 401 error with custom message', () => {
        const error = new app_error_1.UnauthorizedError('Invalid token');
        expect(error.message).toBe('Invalid token');
        expect(error.statusCode).toBe(401);
    });
});
describe('ValidationError', () => {
    it('should create 400 error', () => {
        const error = new app_error_1.ValidationError('Invalid email');
        expect(error.message).toBe('Invalid email');
        expect(error.statusCode).toBe(400);
        expect(error.code).toBe('VALIDATION_ERROR');
    });
});
describe('ConflictError', () => {
    it('should create 409 error', () => {
        const error = new app_error_1.ConflictError('Email already exists');
        expect(error.message).toBe('Email already exists');
        expect(error.statusCode).toBe(409);
        expect(error.code).toBe('CONFLICT');
    });
});
describe('ForbiddenError', () => {
    it('should create 403 error', () => {
        const error = new app_error_1.ForbiddenError();
        expect(error.message).toBe('Forbidden');
        expect(error.statusCode).toBe(403);
        expect(error.code).toBe('FORBIDDEN');
    });
});
