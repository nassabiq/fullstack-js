"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const SignUp_1 = require("../../../src/application/usecase/auth/SignUp");
const app_error_1 = require("../../../src/shared/errors/app-error");
describe("SignUp", () => {
    const mockRepository = {
        findByEmail: jest.fn(),
        findById: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    };
    beforeEach(() => {
        jest.clearAllMocks();
    });
    it("should throw ConflictError if email already exists", async () => {
        mockRepository.findByEmail.mockResolvedValue({ id: "1", email: "test@test.com" });
        const signUp = new SignUp_1.SignUp(mockRepository);
        await expect(signUp.execute({
            email: "test@test.com",
            password: "password123",
            name: "Test",
        })).rejects.toThrow(app_error_1.ConflictError);
        expect(mockRepository.findByEmail).toHaveBeenCalledWith("test@test.com");
        expect(mockRepository.create).not.toHaveBeenCalled();
    });
    it("should create user if email is new", async () => {
        mockRepository.findByEmail.mockResolvedValue(null);
        mockRepository.create.mockResolvedValue({
            id: "1",
            email: "test@test.com",
            name: "Test",
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        const signUp = new SignUp_1.SignUp(mockRepository);
        const result = await signUp.execute({
            email: "test@test.com",
            password: "password123",
            name: "Test",
        });
        expect(result.email).toBe("test@test.com");
        expect(mockRepository.create).toHaveBeenCalledWith({
            email: "test@test.com",
            passwordHash: "password123",
            name: "Test",
        });
    });
    it("should return user data on success", async () => {
        mockRepository.findByEmail.mockResolvedValue(null);
        mockRepository.create.mockResolvedValue({
            id: "123",
            email: "new@test.com",
            name: "New User",
            createdAt: new Date("2024-01-01"),
            updatedAt: new Date("2024-01-01"),
        });
        const signUp = new SignUp_1.SignUp(mockRepository);
        const result = await signUp.execute({
            email: "new@test.com",
            password: "password123",
            name: "New User",
        });
        expect(result).toHaveProperty("id");
        expect(result.email).toBe("new@test.com");
        expect(result.name).toBe("New User");
        expect(result).toHaveProperty("createdAt");
    });
});
